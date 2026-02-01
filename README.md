# Royalty Splitter dApp

A decentralized application (dApp) for transparent and automated royalty distribution between content producers and theatres using blockchain technology.

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Architecture](#architecture)
- [Smart Contract](#smart-contract)
- [Frontend Application](#frontend-application)
- [Prerequisites](#prerequisites)
- [Installation & Setup](#installation--setup)
- [Usage](#usage)
- [API Reference](#api-reference)
- [Security](#security)
- [Contributing](#contributing)
- [License](#license)

## 🎯 Overview

The Royalty Splitter dApp enables fair and transparent revenue sharing between content creators (producers) and distribution platforms (theatres). Built on Ethereum blockchain, it ensures automated royalty distribution without intermediaries, providing complete transparency and immutability of all transactions.

### Key Benefits

- **Transparency**: All transactions are recorded on the blockchain
- **Automation**: Smart contract handles royalty distribution automatically
- **Security**: Cryptographic security and decentralized storage
- **Cost Efficiency**: Eliminates intermediaries and reduces transaction costs
- **Real-time Tracking**: Live dashboard for monitoring revenues and distributions

## ✨ Features

### Core Functionality

- **Automated Royalty Splitting**: Configurable percentage-based revenue distribution
- **Secure Withdrawals**: Role-based access control for fund withdrawals
- **Real-time Dashboard**: Live statistics and transaction monitoring
- **Admin Controls**: Owner can update split ratios and manage contract settings
- **Transaction History**: Complete audit trail of all payments and distributions

### User Roles

1. **Owner/Admin**: Can update split ratios and transfer ownership
2. **Producer**: Can withdraw their share of royalties
3. **Theatre**: Can withdraw their share of royalties
4. **Payers**: Anyone can send payments to the contract

## 🏗️ Architecture

### System Components

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend UI   │────│   Smart Contract │────│   Blockchain    │
│   (React App)   │    │  (Solidity)     │    │   (Ethereum)    │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │                       │
         └───────────────────────┼───────────────────────┘
                                 │
                    ┌─────────────────┐
                    │   MetaMask      │
                    │   Wallet        │
                    └─────────────────┘
```

### Technology Stack

- **Frontend**: React 19, Tailwind CSS, Recharts, Lucide React
- **Blockchain**: Ethereum (Solidity ^0.8.28)
- **Development Tools**: Hardhat, Ethers.js v6
- **Wallet Integration**: MetaMask
- **Styling**: Tailwind CSS with custom gradients and animations

## 📄 Smart Contract

### Contract Details

- **Name**: RoyaltySplitter
- **Version**: Solidity ^0.8.28
- **Network**: Ethereum-compatible networks
- **Contract Address**: `0x5FbDB2315678afecb367f032d93F642f64180aa3` (Local deployment)

### State Variables

```solidity
address payable public producer;      // Producer's wallet address
address payable public theatre;       // Theatre's wallet address
address public owner;                 // Contract owner's address
uint256 public producerShare;         // Producer's percentage (e.g., 70)
uint256 public theatreShare;          // Theatre's percentage (e.g., 30)
uint256 public producerBalance;       // Producer's accumulated balance
uint256 public theatreBalance;        // Theatre's accumulated balance
uint256 public totalRoyaltiesReceived; // Total ETH received
uint256 public totalTransactions;     // Total number of transactions
```

### Key Functions

#### Constructor
```solidity
constructor(
    address payable _producer,
    address payable _theatre,
    uint256 _producerShare,
    uint256 _theatreShare
)
```

#### Public Functions
- `receive()`: Accepts ETH payments and automatically splits royalties
- `withdrawProducer()`: Producer can withdraw their accumulated balance
- `withdrawTheatre()`: Theatre can withdraw their accumulated balance
- `updateShares(uint256, uint256)`: Owner can update split ratios
- `getStats()`: Returns comprehensive contract statistics

#### View Functions
- `getProducerBalance()`: Returns producer's current balance
- `getTheatreBalance()`: Returns theatre's current balance
- `producer()`, `theatre()`, `owner()`: Returns respective addresses

### Events

```solidity
event RoyaltyReceived(uint256 amount, uint256 timestamp);
event RoyaltySplit(address indexed recipient, uint256 amount, uint256 timestamp);
event Withdrawn(address indexed recipient, uint256 amount, uint256 timestamp);
event SharesUpdated(uint256 newProducerShare, uint256 newTheatreShare, uint256 timestamp);
```

## 🎨 Frontend Application

### Components Overview

The React application provides an intuitive interface for interacting with the royalty splitter contract:

#### Main Features

1. **Wallet Connection**
   - MetaMask integration
   - Network validation
   - Account management

2. **Dashboard**
   - Real-time statistics display
   - Revenue distribution charts
   - Transaction history visualization

3. **Payment Interface**
   - Send royalty payments to contract
   - Transaction confirmation
   - Success/error feedback

4. **Withdrawal System**
   - Role-based withdrawal buttons
   - Balance validation
   - Secure transaction processing

5. **Admin Panel**
   - Update split ratios
   - Ownership management
   - Contract configuration

### UI/UX Design

- **Modern Design**: Gradient backgrounds with glassmorphism effects
- **Responsive Layout**: Mobile-first design approach
- **Interactive Charts**: Pie charts and line graphs for data visualization
- **Real-time Updates**: Live data synchronization with blockchain
- **Accessibility**: Proper contrast ratios and keyboard navigation

## 🔧 Prerequisites

Before running this project, ensure you have:

- **Node.js** (v16 or higher)
- **npm** or **yarn**
- **MetaMask** browser extension
- **Git** for version control
- **Hardhat** for smart contract development

### System Requirements

- **OS**: Windows 10+, macOS 10.15+, Linux
- **RAM**: 4GB minimum, 8GB recommended
- **Storage**: 2GB free space
- **Network**: Stable internet connection for blockchain interactions

## 🚀 Installation & Setup

### Backend Setup (Smart Contract)

1. **Navigate to backend directory**:
   ```bash
   cd backend
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Compile contracts**:
   ```bash
   npx hardhat compile
   ```

4. **Run tests**:
   ```bash
   npx hardhat test
   ```

5. **Deploy locally**:
   ```bash
   npx hardhat node
   # In another terminal:
   npx hardhat ignition deploy ./ignition/modules/Lock.js
   ```

### Frontend Setup (React App)

1. **Navigate to frontend directory**:
   ```bash
   cd frontend
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Start development server**:
   ```bash
   npm start
   ```

4. **Build for production**:
   ```bash
   npm run build
   ```

### Environment Configuration

Create a `.env` file in the backend directory:

```env
# Network Configuration
NETWORK_URL=http://127.0.0.1:8545
PRIVATE_KEY=your_private_key_here

# Contract Addresses
ROYALTY_SPLITTER_ADDRESS=0x5FbDB2315678afecb367f032d93F642f64180aa3
```

## 📖 Usage

### For Content Producers

1. **Connect Wallet**: Click "Connect Wallet" and approve MetaMask connection
2. **Send Payments**: Enter amount in ETH and click "Send Royalty Payment"
3. **Monitor Revenue**: View real-time balance and transaction history
4. **Withdraw Funds**: Click "Withdraw Producer" when balance is available

### For Theatres

1. **Connect Wallet**: Use theatre's MetaMask wallet
2. **View Statistics**: Monitor revenue distribution and performance
3. **Withdraw Earnings**: Click "Withdraw Theatre" to claim accumulated funds

### For Administrators

1. **Access Admin Panel**: Connect with owner's wallet to see admin controls
2. **Update Split Ratios**: Modify producer/theatre share percentages
3. **Monitor System**: View comprehensive statistics and transaction logs

### General Usage Flow

```
1. Deploy Smart Contract → 2. Configure Addresses & Shares → 3. Connect Frontend
4. Send Royalty Payments → 5. Automatic Distribution → 6. Withdraw Funds
```

## 📚 API Reference

### Smart Contract Functions

#### Write Functions

| Function | Parameters | Description |
|----------|------------|-------------|
| `receive()` | - | Accepts ETH and splits according to configured ratios |
| `withdrawProducer()` | - | Withdraws producer's accumulated balance |
| `withdrawTheatre()` | - | Withdraws theatre's accumulated balance |
| `updateShares()` | `uint256, uint256` | Updates producer and theatre share percentages |
| `transferOwnership()` | `address` | Transfers contract ownership to new address |

#### Read Functions

| Function | Returns | Description |
|----------|---------|-------------|
| `getStats()` | `(uint256, uint256, uint256, uint256, uint256, uint256)` | Returns all contract statistics |
| `getProducerBalance()` | `uint256` | Returns producer's current balance |
| `getTheatreBalance()` | `uint256` | Returns theatre's current balance |
| `producer()` | `address` | Returns producer's address |
| `theatre()` | `address` | Returns theatre's address |
| `owner()` | `address` | Returns contract owner's address |

### Frontend Components

#### Main Components

- `App.js`: Main application component with wallet integration
- Contract interaction utilities in `src/utils/`
- Contract artifacts in `src/contracts/`

## 🔒 Security

### Smart Contract Security

- **Access Control**: Only authorized users can perform sensitive operations
- **Input Validation**: All inputs are validated before processing
- **Reentrancy Protection**: Functions are designed to prevent reentrancy attacks
- **Overflow Protection**: Uses Solidity ^0.8.28 with built-in overflow checks

### Frontend Security

- **Wallet Security**: Secure MetaMask integration
- **Input Sanitization**: All user inputs are validated and sanitized
- **Error Handling**: Comprehensive error handling and user feedback
- **HTTPS Only**: All communications use secure protocols

### Best Practices Implemented

- **Fail-Safe Mechanisms**: Contract includes emergency stop capabilities
- **Audit Trail**: Complete transaction logging and event emission
- **Gas Optimization**: Efficient contract design to minimize transaction costs
- **Upgradeability**: Contract ownership can be transferred if needed

## 🤝 Contributing

We welcome contributions to improve the Royalty Splitter dApp!

### Development Guidelines

1. **Fork the repository**
2. **Create a feature branch**: `git checkout -b feature/your-feature-name`
3. **Make your changes** and ensure tests pass
4. **Commit your changes**: `git commit -m 'Add some feature'`
5. **Push to the branch**: `git push origin feature/your-feature-name`
6. **Open a Pull Request**

### Testing

```bash
# Run smart contract tests
cd backend
npx hardhat test

# Run frontend tests
cd frontend
npm test
```

### Code Style

- **Solidity**: Follow official Solidity style guide
- **JavaScript/React**: Use ESLint configuration
- **Documentation**: Keep README and code comments updated

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 📞 Support

For support and questions:

- **Issues**: Open an issue on GitHub
- **Discussions**: Use GitHub Discussions for questions
- **Documentation**: Check this README for detailed information

## 🔄 Future Enhancements

### Planned Features

- **Multi-token Support**: Support for ERC-20 tokens beyond ETH
- **Batch Payments**: Process multiple royalty payments simultaneously
- **Advanced Analytics**: Enhanced reporting and analytics dashboard
- **Mobile App**: Native mobile application for iOS and Android
- **Cross-chain Support**: Deploy on multiple blockchain networks

### Technical Improvements

- **Gas Optimization**: Further reduce transaction costs
- **Layer 2 Integration**: Support for Polygon, Arbitrum, etc.
- **NFT Integration**: Royalty splitting for NFT collections
- **DAO Governance**: Community governance for contract parameters

---

**Built with ❤️ for transparent content monetization**
