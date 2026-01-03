// src/pages/Home.jsx
import React, { useState, useEffect } from 'react';
import { useContract } from '../contexts/ContractContext';
import Web3 from 'web3';

export default function Home() {
  const { contract, account } = useContract();
  const [registered, setRegistered] = useState(false);
  const [name, setName] = useState('');
  const [depositAmount, setDepositAmount] = useState('');
  const [transferToAddress, setTransferToAddress] = useState('');
  const [transferAmount, setTransferAmount] = useState('');
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [thresholdAddress, setThresholdAddress] = useState('');
  const [thresholdAmount, setThresholdAmount] = useState('');
  const [balance, setBalance] = useState('0');

  const fetchBalance = async () => {
    if (!contract || !account) return;
    try {
      const bal = await contract.methods.getBalance(account).call();
      setBalance(Web3.utils.fromWei(bal, 'ether'));
    } catch (err) {
      console.error(err);
    }
  };

  const checkRegistration = async () => {
    if (!contract || !account) return;
    try {
      const user = await contract.methods.users(account).call();
      setRegistered(user.exists);
      fetchBalance();
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    checkRegistration();
  }, [contract, account]);

  const handleRegister = async () => {
    if (!contract || !name) return;
    await contract.methods.registerUser(name).send({ from: account });
    setRegistered(true);
    fetchBalance();
  };

  const handleDeposit = async () => {
    if (!contract || !depositAmount) return;
    await contract.methods.deposit().send({ from: account, value: Web3.utils.toWei(depositAmount, 'ether') });
    fetchBalance();
  };

  const handleTransfer = async () => {
    if (!contract || !transferToAddress || !transferAmount) return;
    await contract.methods.transferTo(transferToAddress, Web3.utils.toWei(transferAmount, 'ether')).send({ from: account });
    fetchBalance();
  };

  const handleWithdraw = async () => {
    if (!contract || !withdrawAmount) return;
    await contract.methods.withdraw(Web3.utils.toWei(withdrawAmount, 'ether')).send({ from: account });
    fetchBalance();
  };

  const handleThreshold = async () => {
    if (!contract || !thresholdAddress || !thresholdAmount) return;
    await contract.methods.executeIfThreshold(thresholdAddress, Web3.utils.toWei(thresholdAmount, 'ether')).send({ from: account });
    fetchBalance();
  };

  return (
    <div style={{ padding: '2rem' }}>
      <h1>Bank dApp</h1>
      <p>Account: {account}</p>
      <p>Balance: {balance} ETH</p>

      {!registered ? (
        <div>
          <h2>Register User</h2>
          <input type="text" placeholder="Enter name" value={name} onChange={e => setName(e.target.value)} />
          <button onClick={handleRegister}>Register</button>
        </div>
      ) : (
        <div>
          <h2>Actions</h2>

          <div>
            <h3>Deposit</h3>
            <input type="number" placeholder="Amount in ETH" value={depositAmount} onChange={e => setDepositAmount(e.target.value)} />
            <button onClick={handleDeposit}>Deposit</button>
          </div>

          <div>
            <h3>Transfer</h3>
            <input type="text" placeholder="Recipient address" value={transferToAddress} onChange={e => setTransferToAddress(e.target.value)} />
            <input type="number" placeholder="Amount in ETH" value={transferAmount} onChange={e => setTransferAmount(e.target.value)} />
            <button onClick={handleTransfer}>Send</button>
          </div>

          <div>
            <h3>Withdraw</h3>
            <input type="number" placeholder="Amount in ETH" value={withdrawAmount} onChange={e => setWithdrawAmount(e.target.value)} />
            <button onClick={handleWithdraw}>Withdraw</button>
          </div>

          <div>
            <h3>Execute Threshold</h3>
            <input type="text" placeholder="Recipient address" value={thresholdAddress} onChange={e => setThresholdAddress(e.target.value)} />
            <input type="number" placeholder="Threshold ETH" value={thresholdAmount} onChange={e => setThresholdAmount(e.target.value)} />
            <button onClick={handleThreshold}>Execute</button>
          </div>
        </div>
      )}
    </div>
  );
}
