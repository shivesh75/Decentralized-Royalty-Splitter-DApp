// Import the Hardhat and Ethers libraries
const { ethers } = require("hardhat");

async function main() {
  // 1. Get the accounts from your local Hardhat node
  // The first account is the "deployer", the next two will be our producer and theatre
  const [deployer, producer, theatre] = await ethers.getSigners();

  console.log("Deploying contract with the account:", deployer.address);
  console.log("----------------------------------------------------");

  // 2. Define the arguments for your contract's constructor
  // These match the order and type of your Solidity constructor
  const producerAddress = producer.address;
  const theatreAddress = theatre.address;
  const producerShare = 70; // 70%
  const theatreShare = 30;  // 30%

  console.log("Producer address:", producerAddress);
  console.log("Theatre address:", theatreAddress);
  console.log(`Shares: Producer ${producerShare}%, Theatre ${theatreShare}%`);
  
  // 3. Get the Contract Factory for "RoyaltySplitter"
  const RoyaltySplitter = await ethers.getContractFactory("RoyaltySplitter");

  console.log("\n Deploying RoyaltySplitter contract...");

  // 4. Deploy the contract, passing in the four arguments
  const royaltySplitter = await RoyaltySplitter.deploy(
    producerAddress,
    theatreAddress,
    producerShare,
    theatreShare
  );

  // 5. Wait for the deployment transaction to be confirmed
  await royaltySplitter.waitForDeployment();

  // 6. Print the final contract address
  const contractAddress = await royaltySplitter.getAddress();
  console.log(` RoyaltySplitter contract deployed to: ${contractAddress}`);
}

// Standard pattern to run the async main function and handle any errors
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});