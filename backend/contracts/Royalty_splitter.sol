// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

contract RoyaltySplitter {
    address payable public producer;
    address payable public theatre;
    address public owner;
    uint256 public producerShare; // percentage (e.g. 70 means 70%)
    uint256 public theatreShare;  // percentage (e.g. 30 means 30%)
    
    // Track balances for withdrawal
    uint256 public producerBalance;
    uint256 public theatreBalance;
    
    // Track total statistics
    uint256 public totalRoyaltiesReceived;
    uint256 public totalTransactions;
    
    // Events for tracking
    event RoyaltyReceived(uint256 amount, uint256 timestamp);
    event RoyaltySplit(address indexed recipient, uint256 amount, uint256 timestamp);
    event Withdrawn(address indexed recipient, uint256 amount, uint256 timestamp);
    event SharesUpdated(uint256 newProducerShare, uint256 newTheatreShare, uint256 timestamp);

    constructor(
        address payable _producer, 
        address payable _theatre, 
        uint256 _producerShare, 
        uint256 _theatreShare
    ) {
        require(_producerShare + _theatreShare == 100, "Shares must add up to 100%");
        require(_producer != address(0) && _theatre != address(0), "Invalid addresses");
        
        producer = _producer;
        theatre = _theatre;
        producerShare = _producerShare;
        theatreShare = _theatreShare;
        owner = msg.sender;
    }

    // Modifier to restrict access to owner only
    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner can call this function");
        _;
    }

    // Function to receive funds
    receive() external payable {
        require(msg.value > 0, "Must send some ETH");
        splitRoyalties(msg.value);
    }

    // Split royalties and add to balances
    function splitRoyalties(uint256 amount) internal {
        uint256 producerAmount = (amount * producerShare) / 100;
        uint256 theatreAmount = amount - producerAmount;

        producerBalance += producerAmount;
        theatreBalance += theatreAmount;
        totalRoyaltiesReceived += amount;
        totalTransactions += 1;

        emit RoyaltyReceived(amount, block.timestamp);
        emit RoyaltySplit(producer, producerAmount, block.timestamp);
        emit RoyaltySplit(theatre, theatreAmount, block.timestamp);
    }

    // Producer withdrawal function
    function withdrawProducer() external {
        require(msg.sender == producer, "Only producer can withdraw");
        require(producerBalance > 0, "No balance to withdraw");

        uint256 amount = producerBalance;
        producerBalance = 0;

        (bool sent, ) = producer.call{value: amount}("");
        require(sent, "Failed to send to producer");

        emit Withdrawn(producer, amount, block.timestamp);
    }

    // Theatre withdrawal function
    function withdrawTheatre() external {
        require(msg.sender == theatre, "Only theatre can withdraw");
        require(theatreBalance > 0, "No balance to withdraw");

        uint256 amount = theatreBalance;
        theatreBalance = 0;

        (bool sent, ) = theatre.call{value: amount}("");
        require(sent, "Failed to send to theatre");

        emit Withdrawn(theatre, amount, block.timestamp);
    }

    // Update shares (only owner can do this)
    function updateShares(uint256 _producerShare, uint256 _theatreShare) external onlyOwner {
        require(_producerShare + _theatreShare == 100, "Shares must add up to 100%");
        producerShare = _producerShare;
        theatreShare = _theatreShare;
        
        emit SharesUpdated(_producerShare, _theatreShare, block.timestamp);
    }

    // Get contract statistics
    function getStats() external view returns (
        uint256 _totalRoyalties,
        uint256 _totalTransactions,
        uint256 _producerBalance,
        uint256 _theatreBalance,
        uint256 _producerShare,
        uint256 _theatreShare
    ) {
        return (
            totalRoyaltiesReceived,
            totalTransactions,
            producerBalance,
            theatreBalance,
            producerShare,
            theatreShare
        );
    }

    // Get individual balances
    function getProducerBalance() external view returns (uint256) {
        return producerBalance;
    }

    function getTheatreBalance() external view returns (uint256) {
        return theatreBalance;
    }

    // Transfer ownership (optional security feature)// new contract
    function transferOwnership(address newOwner) external onlyOwner {
        require(newOwner != address(0), "Invalid new owner address");
        owner = newOwner;
    }
}