import React, { useState } from 'react';
import { 
  Box, Typography, Paper, Button, Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  IconButton, Dialog, DialogTitle, DialogContent, DialogActions, TextField, Card, Stack
} from '@mui/material';
import { Add as AddIcon, Edit as EditIcon, Delete as DeleteIcon } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useGetVendorsQuery, useCreateVendorMutation, useUpdateVendorMutation, useDeleteVendorMutation } from '../store/apiSlice';
import { useResponsive } from '../utils/responsive';

const VendorsList = ({ hideHeader, selectedMonth, selectedFY }: { hideHeader?: boolean, selectedMonth?: string, selectedFY?: string }) => {
  const { isMobile, isCompact } = useResponsive();
  const navigate = useNavigate();
  const { data: vendors = [], isLoading } = useGetVendorsQuery({ month: selectedMonth, fy: selectedFY });
  const [createVendor] = useCreateVendorMutation();
  const [updateVendor] = useUpdateVendorMutation();
  const [deleteVendor] = useDeleteVendorMutation();

  const [searchQuery, setSearchQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [currentId, setCurrentId] = useState('');
  
  const [formData, setFormData] = useState({
    name: '', contact: '', address: '', services: [] as string[]
  });

  const handleOpen = (vendor?: any) => {
    if (vendor) {
      setEditMode(true);
      setCurrentId(vendor.id);
      setFormData({ name: vendor.name, contact: vendor.contact || '', address: vendor.address || '', services: vendor.services || [] });
    } else {
      setEditMode(false);
      setCurrentId('');
      setFormData({ name: '', contact: '', address: '', services: [] });
    }
    setOpen(true);
  };

  const handleSave = async () => {
    if (editMode) {
      await updateVendor({ id: currentId, vendor: formData });
    } else {
      await createVendor(formData);
    }
    setOpen(false);
  };

  const handleDelete = async (id: string) => {
    if (window.confirm("Are you sure you want to delete this vendor?")) {
      try {
        await deleteVendor(id).unwrap();
      } catch (err) {
        console.error("Failed to delete vendor", err);
      }
    }
  };

  const availableServices = ['Production', 'Polishing', 'Packing', 'Dispatch', 'Carving', 'Inlay'];

  const filteredVendors = vendors.filter(v => v.name.toLowerCase().includes(searchQuery.toLowerCase()) || v.contact?.includes(searchQuery));

  return (
    <Box sx={{ p: hideHeader ? 0 : { xs: 1.5, sm: 3 } }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3, alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
        {!hideHeader && <Typography variant="h5" fontWeight="bold">Vendor Master</Typography>}
        <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center', flexWrap: 'wrap', width: { xs: '100%', sm: 'auto' }, ml: { xs: 0, sm: 'auto' } }}>
          <TextField 
            placeholder="Search vendors..." 
            size="small"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            sx={{ width: { xs: '100%', sm: 260 }, bgcolor: '#fff', borderRadius: 1 }}
          />
          <Button variant="contained" startIcon={<AddIcon />} onClick={() => handleOpen()} sx={{ width: { xs: '100%', sm: 'auto' } }}>
            + Enlist New Vendor
          </Button>
        </Box>
      </Box>

      {isCompact ? (
        <Stack spacing={1.5}>
          {isLoading ? (
            <Paper elevation={0} sx={{ p: 3, textAlign: 'center', border: '1px solid #E0E0E0', borderRadius: 2 }}>
              <Typography color="text.secondary">Loading...</Typography>
            </Paper>
          ) : filteredVendors.length === 0 ? (
            <Paper elevation={0} sx={{ p: 3, textAlign: 'center', border: '1px solid #E0E0E0', borderRadius: 2 }}>
              <Typography color="text.secondary">No vendors found.</Typography>
            </Paper>
          ) : (
            filteredVendors.map((v: any) => (
              <Card
                key={v.id}
                elevation={0}
                onClick={() => navigate(`/vendors/${v.id}`)}
                sx={{
                  p: 2,
                  border: '1px solid #E2E8F0',
                  borderRadius: 2.5,
                  cursor: 'pointer',
                  '&:active': { bgcolor: '#F8FAFC' }
                }}
              >
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 1, mb: 1.5 }}>
                  <Box sx={{ minWidth: 0 }}>
                    <Typography fontWeight={800} sx={{ color: '#0F172A', wordBreak: 'break-word' }}>
                      {v.name}
                    </Typography>
                    {v.contact && (
                      <Typography variant="caption" color="text.secondary">
                        {v.contact}
                      </Typography>
                    )}
                  </Box>
                  <Box sx={{ display: 'flex', gap: 0.5, flexShrink: 0 }}>
                    <IconButton size="small" color="info" onClick={(e) => { e.stopPropagation(); handleOpen(v); }} title="Edit">
                      <EditIcon fontSize="small" />
                    </IconButton>
                    <IconButton size="small" color="error" onClick={(e) => { e.stopPropagation(); handleDelete(v.id); }} title="Delete">
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </Box>
                </Box>
                <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 1, pt: 1.25, borderTop: '1px solid #F1F5F9' }}>
                  <Box>
                    <Typography variant="caption" color="text.secondary" display="block">Opening Balance</Typography>
                    <Typography variant="body2" fontWeight="bold" color="text.secondary">{v.openingBalance || 0}</Typography>
                  </Box>
                  <Box>
                    <Typography variant="caption" color="text.secondary" display="block">Closing Balance</Typography>
                    <Typography variant="body1" fontWeight="bold">{v.balance}</Typography>
                  </Box>
                  <Box>
                    <Typography variant="caption" color="text.secondary" display="block">Month OUT</Typography>
                    <Typography variant="body2" fontWeight="bold" color="error.main">{v.totalOut}</Typography>
                  </Box>
                  <Box>
                    <Typography variant="caption" color="text.secondary" display="block">Month IN</Typography>
                    <Typography variant="body2" fontWeight="bold" color="success.main">{v.totalIn}</Typography>
                  </Box>
                </Box>
              </Card>
            ))
          )}
        </Stack>
      ) : (
        <TableContainer component={Paper} elevation={0} sx={{ border: '1px solid #E0E0E0', borderRadius: 2, overflowX: 'auto' }}>
          <Table sx={{ minWidth: 620 }}>
            <TableHead>
              <TableRow sx={{ bgcolor: 'background.default' }}>
                <TableCell>Vendor Name</TableCell>
                <TableCell align="center">Opening Balance</TableCell>
                <TableCell align="center">Month OUT</TableCell>
                <TableCell align="center">Month IN</TableCell>
                <TableCell align="center">Closing Balance</TableCell>
                <TableCell align="center">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredVendors.map((v: any) => (
                <TableRow key={v.id} hover onClick={() => navigate(`/vendors/${v.id}`)} sx={{ cursor: 'pointer' }}>
                  <TableCell sx={{ fontWeight: 'bold' }}>{v.name}</TableCell>
                  <TableCell align="center" sx={{ color: 'text.secondary', fontWeight: 'bold' }}>{v.openingBalance || 0}</TableCell>
                  <TableCell align="center" sx={{ color: 'error.main', fontWeight: 'bold' }}>{v.totalOut}</TableCell>
                  <TableCell align="center" sx={{ color: 'success.main', fontWeight: 'bold' }}>{v.totalIn}</TableCell>
                  <TableCell align="center" sx={{ fontWeight: 'bold', fontSize: '1.1rem' }}>{v.balance}</TableCell>
                  <TableCell align="center">
                    <IconButton color="info" onClick={(e) => { e.stopPropagation(); handleOpen(v); }} title="Edit">
                      <EditIcon />
                    </IconButton>
                    <IconButton color="error" onClick={(e) => { e.stopPropagation(); handleDelete(v.id); }} title="Delete">
                      <DeleteIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        maxWidth="sm"
        fullWidth
        fullScreen={isMobile}
        slotProps={{ paper: { sx: { borderRadius: { xs: 0, sm: 3 } } } }}
      >
        <DialogTitle>{editMode ? 'Edit Vendor' : 'Add New Vendor'}</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
            <TextField label="Vendor Name" fullWidth value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} />
            <TextField label="Contact Number" fullWidth value={formData.contact} onChange={e => setFormData({ ...formData, contact: e.target.value })} />
            <TextField label="Address" fullWidth multiline rows={2} value={formData.address} onChange={e => setFormData({ ...formData, address: e.target.value })} />

          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 2, flexWrap: 'wrap', gap: 1 }}>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleSave} disabled={!formData.name}>Save</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default VendorsList;
