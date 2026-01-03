// ContractContext.js
import React, { createContext, useContext, useState, useEffect } from 'react';
import Web3 from 'web3';
import { contract_address } from '../config/contract';
import abi from '../config/abi.json';

const ContractContext = createContext();

export const ContractProvider = ({ children }) => {
  const [contract, setContract] = useState(null);
  const [account, setAccount] = useState(null);
  const [accounts, setAccounts] = useState([]);
  const [balance, setBalance] = useState('0');
  const [network, setNetwork] = useState(null);

  useEffect(() => {
    const initializeContract = async () => {
      if (!window.ethereum) {
        alert('Install MetaMask extension!');
        return;
      }

      try {
        const web3 = new Web3(window.ethereum);
        await window.ethereum.request({ method: 'eth_requestAccounts' });

        let chainId = await window.ethereum.request({ method: 'eth_chainId' });
        chainId = parseInt(chainId, 16);

        if (chainId !== 11155111) {
          alert('Switch MetaMask to Sepolia network!');
          return;
        }

        const accounts = await web3.eth.getAccounts();
        if (!accounts || accounts.length === 0) {
          console.error('No accounts found in MetaMask');
          return;
        }

        setAccounts(accounts);
        setAccount(accounts[0]);
        setNetwork(chainId);

        const weiBalance = await web3.eth.getBalance(accounts[0]);
        const etherBalance = web3.utils.fromWei(weiBalance, 'ether');
        setBalance(parseFloat(etherBalance).toFixed(6));

        const contractInstance = new web3.eth.Contract(abi, contract_address);
        setContract(contractInstance);
      } catch (error) {
        console.error('Error initializing contract:', error);
      }
    };

    initializeContract();

    if (window.ethereum) {
      window.ethereum.on('accountsChanged', initializeContract);
      window.ethereum.on('chainChanged', initializeContract);
    }

    return () => {
      if (window.ethereum) {
        window.ethereum.removeListener('accountsChanged', initializeContract);
        window.ethereum.removeListener('chainChanged', initializeContract);
      }
    };
  }, []);

  return (
    <ContractContext.Provider value={{ contract, account, accounts, balance, network }}>
      {children}
    </ContractContext.Provider>
  );
};

export const useContract = () => {
  const context = useContext(ContractContext);
  if (!context) {
    throw new Error('useContract must be used within a ContractProvider');
  }
  return context;
};
