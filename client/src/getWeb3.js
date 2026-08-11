import Web3 from "web3";

const getWeb3 = () =>
  new Promise((resolve, reject) => {
    const getLocalWeb3 = () => {
      const provider = new Web3.providers.HttpProvider(
        "http://127.0.0.1:8545"
      );
      return new Web3(provider);
    };

    const initWeb3 = async () => {
      // Modern dapp browsers...
      if (window.ethereum) {
        const web3 = new Web3(window.ethereum);
        try {
          // Request account access if needed
          if (window.ethereum.request) {
            await window.ethereum.request({ method: "eth_requestAccounts" });
          } else if (window.ethereum.enable) {
            await window.ethereum.enable();
          }
          resolve(web3);
        } catch (error) {
          console.warn("MetaMask is unavailable, using local Ganache.", error);
          resolve(getLocalWeb3());
        }
      }
      // Legacy dapp browsers...
      else if (window.web3) {
        const web3 = new Web3(window.web3.currentProvider || window.web3);
        console.log("Injected web3 detected.");
        resolve(web3);
      }
      // Fallback to localhost...
      else {
        const web3 = getLocalWeb3();
        console.log("No web3 instance injected, using Local web3.");
        resolve(web3);
      }
    };

    if (document.readyState === "complete" || document.readyState === "interactive") {
      initWeb3();
    } else {
      window.addEventListener("load", initWeb3);
    }
  });

export default getWeb3;
