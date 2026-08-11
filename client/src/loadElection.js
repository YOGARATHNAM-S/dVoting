import Web3 from "web3";
import getWeb3 from "./getWeb3";
import Election from "./contracts/Election.json";

const LOCAL_RPC_URL = "http://127.0.0.1:8545";

const loadElection = async () => {
  const injectedWeb3 = await getWeb3();
  const injectedContext = await buildContext(injectedWeb3);

  if (injectedContext) {
    return injectedContext;
  }

  const localWeb3 = new Web3(new Web3.providers.HttpProvider(LOCAL_RPC_URL));
  const localContext = await buildContext(localWeb3);

  if (localContext) {
    return localContext;
  }

  throw new Error(
    "Election contract could not be found on MetaMask or local Ganache. Start Ganache and run npx truffle migrate --network development --reset."
  );
};

const buildContext = async (web3) => {
  try {
    const accounts = await web3.eth.getAccounts();
    const networkId = await web3.eth.net.getId();
    const chainId = await web3.eth.getChainId();
    const deployedNetwork = getDeployedNetwork(networkId, chainId);

    if (!accounts || accounts.length === 0 || !deployedNetwork) {
      return null;
    }

    const code = await web3.eth.getCode(deployedNetwork.address);
    if (!code || code === "0x") {
      return null;
    }

    return {
      web3,
      accounts,
      account: accounts[0],
      networkId,
      chainId,
      instance: new web3.eth.Contract(Election.abi, deployedNetwork.address),
    };
  } catch (error) {
    console.warn("Unable to load Election contract from provider.", error);
    return null;
  }
};

const getDeployedNetwork = (networkId, chainId) => {
  const networks = Election.networks || {};
  return networks[networkId] || networks[chainId] || getLatestDeployedNetwork();
};

const getLatestDeployedNetwork = () => {
  const networkIds = Object.keys(Election.networks || {});
  return Election.networks[networkIds[networkIds.length - 1]];
};

export default loadElection;
