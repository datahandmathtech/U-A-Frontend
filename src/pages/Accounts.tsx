import React, { useState } from 'react';
import { Box, Typography, Button, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Chip, Dialog, DialogTitle, DialogContent, DialogActions, TextField, MenuItem, Card, Stack } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import { useGetInvoicesQuery, useCreateInvoiceMutation, useGetProjectsQuery } from '../store/apiSlice';
import { useResponsive } from '../utils/responsive';

const Accounts: React.FC = () => {
  const { isMobile, isCompact } = useResponsive();
  const { data: invoices, isLoading } = useGetInvoicesQuery();
  const { data: projects } = useGetProjectsQuery();
  const [createInvoice] = useCreateInvoiceMutation();
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({ projectId: '', totalAmount: '', advancePaid: '', dueDate: '' });

  const handleOpen = () => setOpen(true);
  const handleClose = () => setOpen(false);

  const handleSubmit = async () => {
    try {
      await createInvoice({
        ...formData,
        totalAmount: Number(formData.totalAmount),
        advancePaid: Number(formData.advancePaid)
      }).unwrap();
      handleClose();
      setFormData({ projectId: '', totalAmount: '', advancePaid: '', dueDate: '' });
    } catch (err) {
      console.error('Failed to create invoice', err);
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2, mb: 3 }}>
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="h4" sx={{ fontWeight: 'bold', fontSize: { xs: '1.5rem', sm: '2.125rem' } }}>Accounts &amp; Billing</Typography>
          <Typography variant="body2" color="textSecondary">Generate and track invoices for Work Orders.</Typography>
        </Box>
        <Button variant="contained" color="primary" startIcon={<AddIcon />} onClick={handleOpen} sx={{ borderRadius: 8, width: { xs: '100%', sm: 'auto' } }}>
          New Invoice
        </Button>
      </Box>

      {isCompact ? (
        <Stack spacing={1.5}>
          {isLoading ? (
            <Paper elevation={0} sx={{ p: 3, textAlign: 'center', border: '1px solid', borderColor: 'divider', borderRadius: 3 }}>
              <Typography color="text.secondary">Loading...</Typography>
            </Paper>
          ) : invoices?.length === 0 ? (
            <Paper elevation={0} sx={{ p: 3, textAlign: 'center', border: '1px solid', borderColor: 'divider', borderRadius: 3 }}>
              <Typography color="text.secondary">No invoices found.</Typography>
            </Paper>
          ) : (
            invoices?.map((invoice: any) => (
              <Card key={invoice.id} elevation={0} sx={{ p: 2, border: '1px solid', borderColor: 'divider', borderRadius: 3 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 1, mb: 1.25 }}>
                  <Box sx={{ minWidth: 0 }}>
                    <Typography fontWeight="bold" sx={{ color: 'text.primary' }}>{invoice.invoiceNumber}</Typography>
                    <Typography sx={{ fontWeight: 'bold', color: 'primary.main', fontSize: '0.9rem' }}>
                      {invoice.project?.projectId || invoice.projectId}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" display="block" sx={{ wordBreak: 'break-word' }}>
                      {invoice.project?.name || 'Unknown Project'}
                    </Typography>
                  </Box>
                  <Chip 
                    label={invoice.status.toUpperCase()} 
                    color={invoice.status === 'unpaid' ? 'error' : invoice.status === 'paid' ? 'success' : 'warning'} 
                    size="small" 
                    sx={{ fontWeight: 'bold', flexShrink: 0 }}
                  />
                </Box>
                <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 1, pt: 1.25, borderTop: '1px solid', borderColor: 'divider' }}>
                  <Box>
                    <Typography variant="caption" color="text.secondary" display="block">Total</Typography>
                    <Typography variant="body2" fontWeight={700}>₹{invoice.totalAmount.toLocaleString()}</Typography>
                  </Box>
                  <Box>
                    <Typography variant="caption" color="text.secondary" display="block">Advance</Typography>
                    <Typography variant="body2" fontWeight={700}>₹{invoice.advancePaid.toLocaleString()}</Typography>
                  </Box>
                  <Box>
                    <Typography variant="caption" color="text.secondary" display="block">Balance</Typography>
                    <Typography variant="body2" fontWeight="bold" sx={{ color: invoice.balanceAmount > 0 ? 'error.main' : 'success.main' }}>
                      ₹{invoice.balanceAmount.toLocaleString()}
                    </Typography>
                  </Box>
                </Box>
              </Card>
            ))
          )}
        </Stack>
      ) : (
        <TableContainer component={Paper} elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 4 }}>
          <Table sx={{ minWidth: 620 }}>
            <TableHead sx={{ backgroundColor: 'rgba(0,0,0,0.02)' }}>
              <TableRow>
                <TableCell><strong>Invoice No.</strong></TableCell>
                <TableCell><strong>Project</strong></TableCell>
                <TableCell><strong>Total Amount</strong></TableCell>
                <TableCell><strong>Advance</strong></TableCell>
                <TableCell><strong>Balance</strong></TableCell>
                <TableCell><strong>Status</strong></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {isLoading ? (
                <TableRow><TableCell colSpan={6} align="center">Loading...</TableCell></TableRow>
              ) : invoices?.length === 0 ? (
                <TableRow><TableCell colSpan={6} align="center">No invoices found.</TableCell></TableRow>
              ) : (
                invoices?.map((invoice: any) => (
                  <TableRow key={invoice.id} hover>
                    <TableCell sx={{ fontWeight: 'bold' }}>{invoice.invoiceNumber}</TableCell>
                    <TableCell>
                      <Typography sx={{ fontWeight: 'bold', color: 'primary.main' }}>{invoice.project?.projectId || invoice.projectId}</Typography>
                      <Typography variant="caption">{invoice.project?.name || 'Unknown Project'}</Typography>
                    </TableCell>
                    <TableCell>₹{invoice.totalAmount.toLocaleString()}</TableCell>
                    <TableCell>₹{invoice.advancePaid.toLocaleString()}</TableCell>
                    <TableCell sx={{ color: invoice.balanceAmount > 0 ? 'error.main' : 'success.main', fontWeight: 'bold' }}>
                      ₹{invoice.balanceAmount.toLocaleString()}
                    </TableCell>
                    <TableCell>
                      <Chip 
                        label={invoice.status.toUpperCase()} 
                        color={invoice.status === 'unpaid' ? 'error' : invoice.status === 'paid' ? 'success' : 'warning'} 
                        size="small" 
                        sx={{ fontWeight: 'bold' }}
                      />
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {/* Add Invoice Dialog */}
      <Dialog open={open} onClose={handleClose} fullWidth maxWidth="sm" fullScreen={isMobile} slotProps={{ paper: { sx: { borderRadius: { xs: 0, sm: 4 } } } }}>
        <DialogTitle sx={{ fontWeight: 'bold' }}>Generate New Invoice</DialogTitle>
        <DialogContent dividers>
          <Box component="form" sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <TextField 
              select
              label="Select Project" 
              fullWidth 
              value={formData.projectId} 
              onChange={(e) => setFormData({...formData, projectId: e.target.value})} 
            >
              {projects && projects.length > 0 ? (
                projects.map((p: any) => (
                  <MenuItem key={p.id} value={p.id}>{p.name} ({p.projectId})</MenuItem>
                ))
              ) : (
                <MenuItem value="" disabled>No projects available. Please create one first.</MenuItem>
              )}
            </TextField>
            <TextField 
              label="Total Amount (₹)" 
              type="number"
              fullWidth 
              value={formData.totalAmount} 
              onChange={(e) => setFormData({...formData, totalAmount: e.target.value})} 
            />
            <TextField 
              label="Advance Paid (₹)" 
              type="number"
              fullWidth 
              value={formData.advancePaid} 
              onChange={(e) => setFormData({...formData, advancePaid: e.target.value})} 
            />
            <TextField 
              label="Due Date" 
              type="date"
              slotProps={{ inputLabel: { shrink: true } }}
              fullWidth 
              value={formData.dueDate} 
              onChange={(e) => setFormData({...formData, dueDate: e.target.value})} 
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 2, flexWrap: 'wrap', gap: 1 }}>
          <Button onClick={handleClose} color="inherit">Cancel</Button>
          <Button onClick={handleSubmit} variant="contained" color="primary" disabled={!formData.projectId}>Save Invoice</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Accounts;
