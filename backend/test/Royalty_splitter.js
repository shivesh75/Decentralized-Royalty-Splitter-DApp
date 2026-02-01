const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("RoyaltySplitter", function () {
  let RoyaltySplitter, splitter, owner, producer, theatre, customer;

  beforeEach(async function () {
    [owner, producer, theatre, customer] = await ethers.getSigners();
    
    RoyaltySplitter = await ethers.getContractFactory("RoyaltySplitter");
    splitter = await RoyaltySplitter.deploy(
      producer.address,
      theatre.address,
      70, // 70% producer
      30  // 30% theatre
    );
    await splitter.waitForDeployment();
  });

  describe("Deployment", function () {
    it("Should set the correct producer and theatre addresses", async function () {
      expect(await splitter.producer()).to.equal(producer.address);
      expect(await splitter.theatre()).to.equal(theatre.address);
    });

    it("Should set the correct share percentages", async function () {
      expect(await splitter.producerShare()).to.equal(70);
      expect(await splitter.theatreShare()).to.equal(30);
    });

    it("Should set the deployer as owner", async function () {
      expect(await splitter.owner()).to.equal(owner.address);
    });

    it("Should revert if shares do not add up to 100%", async function () {
      await expect(
        RoyaltySplitter.deploy(producer.address, theatre.address, 60, 50)
      ).to.be.revertedWith("Shares must add up to 100%");
    });

    it("Should revert if invalid addresses are provided", async function () {
      await expect(
        RoyaltySplitter.deploy(
          ethers.ZeroAddress,
          theatre.address,
          70,
          30
        )
      ).to.be.revertedWith("Invalid addresses");
    });
  });

  describe("Receiving Payments", function () {
    it("Should split incoming ETH correctly", async function () {
      const amount = ethers.parseEther("1.0");
      
      await customer.sendTransaction({
        to: await splitter.getAddress(),
        value: amount,
      });

      const producerBalance = await splitter.producerBalance();
      const theatreBalance = await splitter.theatreBalance();

      expect(producerBalance).to.equal(ethers.parseEther("0.7")); // 70%
      expect(theatreBalance).to.equal(ethers.parseEther("0.3")); // 30%
    });

    it("Should update total royalties received", async function () {
      const amount = ethers.parseEther("2.0");
      
      await customer.sendTransaction({
        to: await splitter.getAddress(),
        value: amount,
      });

      expect(await splitter.totalRoyaltiesReceived()).to.equal(amount);
    });

    it("Should increment transaction count", async function () {
      await customer.sendTransaction({
        to: await splitter.getAddress(),
        value: ethers.parseEther("1.0"),
      });

      await customer.sendTransaction({
        to: await splitter.getAddress(),
        value: ethers.parseEther("0.5"),
      });

      expect(await splitter.totalTransactions()).to.equal(2);
    });

    it("Should emit RoyaltyReceived event", async function () {
      const amount = ethers.parseEther("1.0");
      
      await expect(
        customer.sendTransaction({
          to: await splitter.getAddress(),
          value: amount,
        })
      ).to.emit(splitter, "RoyaltyReceived");
    });

    it("Should revert if 0 ETH is sent", async function () {
      await expect(
        customer.sendTransaction({
          to: await splitter.getAddress(),
          value: 0,
        })
      ).to.be.revertedWith("Must send some ETH");
    });
  });

  describe("Withdrawals", function () {
    beforeEach(async function () {
      // Send 10 ETH to the contract
      await customer.sendTransaction({
        to: await splitter.getAddress(),
        value: ethers.parseEther("10.0"),
      });
    });

    it("Should allow producer to withdraw their balance", async function () {
      const initialBalance = await ethers.provider.getBalance(producer.address);
      
      const tx = await splitter.connect(producer).withdrawProducer();
      const receipt = await tx.wait();
      const gasUsed = receipt.gasUsed * receipt.gasPrice;

      const finalBalance = await ethers.provider.getBalance(producer.address);
      const withdrawn = finalBalance - initialBalance + gasUsed;

      expect(withdrawn).to.equal(ethers.parseEther("7.0")); // 70% of 10 ETH
      expect(await splitter.producerBalance()).to.equal(0);
    });

    it("Should allow theatre to withdraw their balance", async function () {
      const initialBalance = await ethers.provider.getBalance(theatre.address);
      
      const tx = await splitter.connect(theatre).withdrawTheatre();
      const receipt = await tx.wait();
      const gasUsed = receipt.gasUsed * receipt.gasPrice;

      const finalBalance = await ethers.provider.getBalance(theatre.address);
      const withdrawn = finalBalance - initialBalance + gasUsed;

      expect(withdrawn).to.equal(ethers.parseEther("3.0")); // 30% of 10 ETH
      expect(await splitter.theatreBalance()).to.equal(0);
    });

    it("Should revert if non-producer tries to withdraw producer funds", async function () {
      await expect(
        splitter.connect(customer).withdrawProducer()
      ).to.be.revertedWith("Only producer can withdraw");
    });

    it("Should revert if non-theatre tries to withdraw theatre funds", async function () {
      await expect(
        splitter.connect(customer).withdrawTheatre()
      ).to.be.revertedWith("Only theatre can withdraw");
    });

    it("Should revert if producer tries to withdraw with 0 balance", async function () {
      await splitter.connect(producer).withdrawProducer();
      
      await expect(
        splitter.connect(producer).withdrawProducer()
      ).to.be.revertedWith("No balance to withdraw");
    });

    it("Should emit Withdrawn event", async function () {
      await expect(
        splitter.connect(producer).withdrawProducer()
      ).to.emit(splitter, "Withdrawn");
    });
  });

  describe("Admin Functions", function () {
    it("Should allow owner to update shares", async function () {
      await splitter.connect(owner).updateShares(60, 40);

      expect(await splitter.producerShare()).to.equal(60);
      expect(await splitter.theatreShare()).to.equal(40);
    });

    it("Should revert if non-owner tries to update shares", async function () {
      await expect(
        splitter.connect(customer).updateShares(60, 40)
      ).to.be.revertedWith("Only owner can call this function");
    });

    it("Should revert if new shares don't add up to 100%", async function () {
      await expect(
        splitter.connect(owner).updateShares(60, 50)
      ).to.be.revertedWith("Shares must add up to 100%");
    });

    it("Should emit SharesUpdated event", async function () {
      await expect(
        splitter.connect(owner).updateShares(80, 20)
      ).to.emit(splitter, "SharesUpdated");
    });

    it("Should allow owner to transfer ownership", async function () {
      await splitter.connect(owner).transferOwnership(customer.address);
      expect(await splitter.owner()).to.equal(customer.address);
    });

    it("Should revert if transferring to zero address", async function () {
      await expect(
        splitter.connect(owner).transferOwnership(ethers.ZeroAddress)
      ).to.be.revertedWith("Invalid new owner address");
    });
  });

  describe("getStats Function", function () {
    it("Should return correct statistics", async function () {
      await customer.sendTransaction({
        to: await splitter.getAddress(),
        value: ethers.parseEther("5.0"),
      });

      const stats = await splitter.getStats();
      
      expect(stats[0]).to.equal(ethers.parseEther("5.0")); // totalRoyalties
      expect(stats[1]).to.equal(1); // totalTransactions
      expect(stats[2]).to.equal(ethers.parseEther("3.5")); // producerBalance (70%)
      expect(stats[3]).to.equal(ethers.parseEther("1.5")); // theatreBalance (30%)
      expect(stats[4]).to.equal(70); // producerShare
      expect(stats[5]).to.equal(30); // theatreShare
    });
  });

  describe("Integration Tests", function () {
    it("Should handle multiple payments and withdrawals correctly", async function () {
      // First payment
      await customer.sendTransaction({
        to: await splitter.getAddress(),
        value: ethers.parseEther("10.0"),
      });

      // Producer withdraws
      await splitter.connect(producer).withdrawProducer();
      expect(await splitter.producerBalance()).to.equal(0);

      // Second payment
      await customer.sendTransaction({
        to: await splitter.getAddress(),
        value: ethers.parseEther("5.0"),
      });

      // Check balances
      expect(await splitter.producerBalance()).to.equal(ethers.parseEther("3.5"));
      expect(await splitter.theatreBalance()).to.equal(ethers.parseEther("4.5")); // 3 + 1.5
    });

    it("Should work correctly after share update", async function () {
      // Send with 70/30 split
      await customer.sendTransaction({
        to: await splitter.getAddress(),
        value: ethers.parseEther("10.0"),
      });

      // Update to 50/50
      await splitter.connect(owner).updateShares(50, 50);

      // Send again
      await customer.sendTransaction({
        to: await splitter.getAddress(),
        value: ethers.parseEther("10.0"),
      });

      // Check final balances: 7 (from 70%) + 5 (from 50%) = 12 for producer
      expect(await splitter.producerBalance()).to.equal(ethers.parseEther("12.0"));
      expect(await splitter.theatreBalance()).to.equal(ethers.parseEther("8.0"));
    });
  });
});