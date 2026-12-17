import React, { useState } from 'react';
import { Box, Typography, Button, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Chip, Dialog, DialogTitle, DialogContent, DialogActions, TextField, MenuItem, Card, Stack } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import PrecisionManufacturingIcon from '@mui/icons-material/PrecisionManufacturing';
import { useGetMachinesQuery, useAddMachineMutation, useDeleteMachineMutation } from '../store/apiSlice';
import { useResponsive } from '../utils/responsive';

const Machines: React.FC = () => {
  const { isMobile, isCompact } = useResponsive();
  const { data: machines, isLoading } = useGetMachinesQuery();
  const [addMachine, { isLoading: isAdding }] = useAddMachineMutation();
  const [deleteMachine] = useDeleteMachineMutation();

  const [open, setOpen] = useState(false);
  const [newMachine, setNewMachine] = useState({ name: '', type: 'CNC', hourlyCost: '', maintenanceIntervalHours: '200' });

  const handleAdd = async () => {
    if (!newMachine.name.trim()) return;
    try {
      await addMachine(newMachine).unwrap();
      setOpen(false);
      setNewMachine({ name: '', type: 'CNC', hourlyCost: '', maintenanceIntervalHours: '200' });
    } catch (err) {
      console.error('Failed to add machine', err);
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this machine?')) {
      await deleteMachine(id);
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1.5, mb: 3 }}>
        <Typography variant="h4" fontWeight="bold" sx={{ fontSize: { xs: '1.5rem', sm: '2.125rem' } }}>Machine Master</Typography>
        <Button variant="contained" color="primary" startIcon={<AddIcon />} onClick={() => setOpen(true)} sx={{ width: { xs: '100%', sm: 'auto' } }}>
          Add Machine
        </Button>
      </Box>

      {isCompact ? (
        <Stack spacing={1.5}>
          {isLoading ? (
            <Paper elevation={0} sx={{ p: 3, textAlign: 'center', border: '1px solid', borderColor: 'divider', borderRadius: 2 }}>
              <Typography color="text.secondary">Loading...</Typography>
            </Paper>
          ) : machines?.length === 0 ? (
            <Paper elevation={0} sx={{ p: 3, textAlign: 'center', border: '1px solid', borderColor: 'divider', borderRadius: 2 }}>
              <Typography color="text.secondary">No machines found.</Typography>
            </Paper>
          ) : (
            [...(machines || [])].sort((a: any, b: any) => a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' })).map((machine: any) => {
              const needsMaintenance = (machine.totalRunHours || 0) >= (machine.maintenanceIntervalHours || 200);
              return (
                <Card key={machine.id} elevation={0} sx={{ p: 2, border: '1px solid', borderColor: 'divider', borderRadius: 2.5 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 1, mb: 1.25 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0 }}>
                      <PrecisionManufacturingIcon color="action" sx={{ flexShrink: 0 }} />
                      <Box sx={{ minWidth: 0 }}>
                        <Typography fontWeight="bold" sx={{ wordBreak: 'break-word' }}>{machine.name}</Typography>
                        <Typography variant="caption" color="text.secondary">{machine.type}</Typography>
                      </Box>
                    </Box>
                    <Chip 
                      label={needsMaintenance ? 'NEEDS SERVICE' : machine.status.toUpperCase()} 
                      color={needsMaintenance ? 'error' : (machine.status === 'active' ? 'success' : 'default')} 
                      size="small" 
                      sx={{ flexShrink: 0 }}
                    />
                  </Box>

                  <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 1, py: 1, borderTop: '1px solid', borderBottom: '1px solid', borderColor: 'divider', mb: 1 }}>
                    <Box>
                      <Typography variant="caption" color="text.secondary" display="block">Hourly Cost</Typography>
                      <Typography variant="body2" fontWeight={700}>₹{machine.hourlyCost}</Typography>
                    </Box>
                    <Box>
                      <Typography variant="caption" color="text.secondary" display="block">Run Hours</Typography>
                      <Typography variant="body2" fontWeight={700}>{machine.totalRunHours?.toFixed(1) || 0} hrs</Typography>
                    </Box>
                    <Box>
                      <Typography variant="caption" color="text.secondary" display="block">Service Due</Typography>
                      <Typography variant="body2" fontWeight={700}>{machine.maintenanceIntervalHours} hrs</Typography>
                    </Box>
                  </Box>

                  <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <Button color="error" size="small" startIcon={<DeleteIcon />} onClick={() => handleDelete(machine.id)}>
                      Delete
                    </Button>
                  </Box>
                </Card>
              );
            })
          )}
        </Stack>
      ) : (
        <TableContainer component={Paper} elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 2 }}>
          <Table sx={{ minWidth: 620 }}>
            <TableHead sx={{ backgroundColor: 'secondary.main' }}>
              <TableRow>
                <TableCell><strong>Machine Name</strong></TableCell>
                <TableCell><strong>Type</strong></TableCell>
                <TableCell><strong>Status</strong></TableCell>
                <TableCell><strong>Hourly Cost (₹)</strong></TableCell>
                <TableCell><strong>Run Hours</strong></TableCell>
                <TableCell><strong>Service Due At</strong></TableCell>
                <TableCell align="right"><strong>Actions</strong></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {isLoading ? (
                <TableRow><TableCell colSpan={7} align="center">Loading...</TableCell></TableRow>
              ) : machines?.length === 0 ? (
                <TableRow><TableCell colSpan={7} align="center">No machines found.</TableCell></TableRow>
              ) : (
                [...(machines || [])].sort((a: any, b: any) => a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' })).map((machine: any) => {
                  const needsMaintenance = (machine.totalRunHours || 0) >= (machine.maintenanceIntervalHours || 200);
                  return (
                    <TableRow key={machine.id} hover>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <PrecisionManufacturingIcon color="action" />
                          <span>{machine.name}</span>
                        </Box>
                      </TableCell>
                      <TableCell>{machine.type}</TableCell>
                      <TableCell>
                        <Chip 
                          label={needsMaintenance ? 'NEEDS SERVICE' : machine.status.toUpperCase()} 
                          color={needsMaintenance ? 'error' : (machine.status === 'active' ? 'success' : 'default')} 
                          size="small" 
                        />
                      </TableCell>
                      <TableCell>₹{machine.hourlyCost}</TableCell>
                      <TableCell>{machine.totalRunHours?.toFixed(1) || 0} hrs</TableCell>
                      <TableCell>{machine.maintenanceIntervalHours} hrs</TableCell>
                      <TableCell align="right">
                        <Button color="error" size="small" onClick={() => handleDelete(machine.id)}>
                          <DeleteIcon />
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {/* Add Machine Dialog */}
      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm" fullScreen={isMobile} slotProps={{ paper: { sx: { borderRadius: { xs: 0, sm: 3 } } } }}>
        <DialogTitle>Add New Machine</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1, minWidth: 0 }}>
            <TextField 
              label="Machine Name" 
              fullWidth 
              value={newMachine.name} 
              onChange={e => setNewMachine({...newMachine, name: e.target.value})} 
            />
            <TextField 
              select 
              label="Machine Type" 
              fullWidth 
              value={newMachine.type} 
              onChange={e => setNewMachine({...newMachine, type: e.target.value})}
            >
              <MenuItem value="CNC">CNC</MenuItem>
              <MenuItem value="Cutter">Edge Cutter</MenuItem>
              <MenuItem value="Polisher">Polishing Machine</MenuItem>
              <MenuItem value="Other">Other</MenuItem>
            </TextField>
            <TextField 
              label="Hourly Cost (₹)" 
              type="number" 
              fullWidth 
              value={newMachine.hourlyCost} 
              onChange={e => setNewMachine({...newMachine, hourlyCost: e.target.value})} 
            />
            <TextField 
              label="Maintenance Interval (Hours)" 
              type="number" 
              fullWidth 
              value={newMachine.maintenanceIntervalHours} 
              onChange={e => setNewMachine({...newMachine, maintenanceIntervalHours: e.target.value})} 
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 2, flexWrap: 'wrap', gap: 1 }}>
          <Button onClick={() => setOpen(false)} disabled={isAdding}>Cancel</Button>
          <Button variant="contained" onClick={handleAdd} disabled={isAdding || !newMachine.name.trim()}>
            {isAdding ? 'Adding...' : 'Add'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Machines;
