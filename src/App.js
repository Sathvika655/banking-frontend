import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  Container, Typography, Table, TableBody, TableCell, TableHead, TableRow,
  Button, TextField, Paper, Box, Chip, CircularProgress, Alert
} from '@mui/material';
import './App.css';

function App() {
  const [customers, setCustomers] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [newCustomer, setNewCustomer] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError('');
      const [customersRes, accountsRes] = await Promise.all([
        axios.get('http://localhost:8080/api/customers'),
        axios.get('http://localhost:8080/api/accounts')
      ]);
      setCustomers(customersRes.data);
      setAccounts(accountsRes.data);
    } catch (err) {
      setError('Backend not running? Check Spring Boot localhost:8080');
    } finally {
      setLoading(false);
    }
  };

  const addCustomer = async () => {
    if (!newCustomer.trim()) return;
    try {
      await axios.post('http://localhost:8080/api/customers', { name: newCustomer });
      setNewCustomer('');
      fetchData();
    } catch (err) {
      alert('Error adding customer');
    }
  };

  if (loading) {
    return (
      <Container maxWidth="lg" style={{ padding: '50px', textAlign: 'center' }}>
        <CircularProgress />
        <Typography variant="h6" mt={2}>Loading Banking Dashboard...</Typography>
      </Container>
    );
  }

  return (
    <Container maxWidth="xl" style={{ padding: '20px' }}>
      <Paper elevation={3} style={{ padding: '30px', marginBottom: '30px', textAlign: 'center' }}>
        <Typography variant="h2" gutterBottom color="primary">
          💳 Sathvika Banking Dashboard
        </Typography>
        <Typography variant="h6" color="textSecondary">
          Full Stack Banking App - Spring Boot + React
        </Typography>
        <Button variant="outlined" onClick={fetchData} style={{ marginTop: '10px' }}>
          🔄 Refresh Data
        </Button>
      </Paper>

      {error && (
        <Alert severity="error" style={{ marginBottom: '20px' }}>
          {error} <Button onClick={fetchData} size="small">Retry</Button>
        </Alert>
      )}

      <Paper elevation={2} style={{ padding: '20px', marginBottom: '20px' }}>
        <Typography variant="h5" gutterBottom>Add New Customer</Typography>
        <Box style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          <TextField
            fullWidth
            variant="outlined"
            placeholder="Enter customer name"
            value={newCustomer}
            onChange={(e) => setNewCustomer(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && addCustomer()}
          />
          <Button variant="contained" onClick={addCustomer} disabled={!newCustomer.trim()}>
            Add Customer
          </Button>
        </Box>
      </Paper>

      <Paper elevation={2} style={{ padding: '20px', marginBottom: '20px' }}>
        <Typography variant="h5" gutterBottom>Customers ({customers.length})</Typography>
        <Table>
          <TableHead><TableRow>
            <TableCell>ID</TableCell>
            <TableCell>Name</TableCell>
          </TableRow></TableHead>
          <TableBody>
            {customers.map(c => (
              <TableRow key={c.id}>
                <TableCell>{c.id}</TableCell>
                <TableCell>{c.name}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Paper>

      <Paper elevation={2} style={{ padding: '20px' }}>
        <Typography variant="h5" gutterBottom>Accounts ({accounts.length})</Typography>
        <Table>
          <TableHead><TableRow>
            <TableCell>ID</TableCell>
            <TableCell>Account #</TableCell>
            <TableCell>Balance</TableCell>
            <TableCell>Customer</TableCell>
          </TableRow></TableHead>
          <TableBody>
            {accounts.map(a => (
              <TableRow key={a.id}>
                <TableCell>{a.id}</TableCell>
                <TableCell>{a.accountNumber}</TableCell>
                <TableCell>${a.balance}</TableCell>
                <TableCell>{a.customer?.name}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Paper>
    </Container>
  );
}

export default App;

