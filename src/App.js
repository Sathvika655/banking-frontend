import React, { useState, useEffect } from 'react';
import { Container, Typography, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField, Button, Box, Alert } from '@mui/material';
import axios from 'axios';

const App = () => {
  const [accounts, setAccounts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [transfer, setTransfer] = useState({ from: '', to: '', amount: '' });
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 5000); // Refresh every 5s
    return () => clearInterval(interval);
  }, []);

  const fetchData = async () => {
    try {
      const [accRes, custRes] = await Promise.all([
        axios.get('http://localhost:8080/api/accounts'),
        axios.get('http://localhost:8080/api/customers')
      ]);
      setAccounts(accRes.data);
      setCustomers(custRes.data);
    } catch (error) {
      console.error('API error:', error);
    }
  };

  const handleTransfer = async () => {
    setLoading(true);
    setMessage('');
    try {
      await axios.post('http://localhost:8080/api/transfers/transfer', {
        fromAccountNumber: transfer.from,
        toAccountNumber: transfer.to,
        amount: parseFloat(transfer.amount)
      });
      setMessage('✅ Transfer successful! Balances updated.');
      setTransfer({ from: '', to: '', amount: '' });
      fetchData();
    } catch (error) {
      setMessage('❌ ' + (error.response?.data || 'Transfer failed'));
    }
    setLoading(false);
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography variant="h3" gutterBottom align="center" color="primary">
        🏦 Sathvika Banking Dashboard
      </Typography>

      <Alert severity="info" sx={{ mb: 3 }}>
        Backend: <strong>localhost:8080</strong> | Accounts: <strong>{accounts.length}</strong> |
        Customers: <strong>{customers.length}</strong>
      </Alert>

      {/* Transfer Form */}
      <Paper elevation={3} sx={{ p: 3, mb: 4 }}>
        <Typography variant="h5" gutterBottom>💸 Quick Transfer</Typography>
        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'end' }}>
          <TextField
            label="From"
            value={transfer.from}
            onChange={(e) => setTransfer({...transfer, from: e.target.value})}
            size="small"
            sx={{ minWidth: 140 }}
          />
          <TextField
            label="To"
            value={transfer.to}
            onChange={(e) => setTransfer({...transfer, to: e.target.value})}
            size="small"
            sx={{ minWidth: 140 }}
          />
          <TextField
            label="Amount"
            type="number"
            value={transfer.amount}
            onChange={(e) => setTransfer({...transfer, amount: e.target.value})}
            size="small"
            sx={{ minWidth: 120 }}
          />
          <Button
            variant="contained"
            onClick={handleTransfer}
            disabled={loading || !transfer.from || !transfer.to || !transfer.amount}
          >
            {loading ? 'Processing...' : 'Transfer $'}
          </Button>
        </Box>
        {message && (
          <Alert sx={{ mt: 2 }} severity={message.includes('✅') ? 'success' : 'error'}>
            {message}
          </Alert>
        )}
      </Paper>

      {/* Accounts Table */}
      <Paper elevation={3} sx={{ mb: 4 }}>
        <Typography variant="h6" sx={{ p: 2, bgcolor: 'primary.main', color: 'white' }}>
          💳 Accounts ({accounts.length})
        </Typography>
        <TableContainer sx={{ maxHeight: 400 }}>
          <Table stickyHeader>
            <TableHead>
              <TableRow>
                <TableCell>ID</TableCell>
                <TableCell>Account #</TableCell>
                <TableCell align="right">Balance</TableCell>
                <TableCell>Customer</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {accounts.map((account) => (
                <TableRow key={account.id} hover>
                  <TableCell>{account.id}</TableCell>
                  <TableCell><strong>{account.accountNumber}</strong></TableCell>
                  <TableCell align="right">
                    <Typography variant="h6" color="success.main">
                      ${account.balance?.toLocaleString('en-US', {minimumFractionDigits: 2})}
                    </Typography>
                  </TableCell>
                  <TableCell>{account.customer?.name}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>
    </Container>
  );
};

export default App;

