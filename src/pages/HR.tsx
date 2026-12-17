import React, { useState } from 'react';
import { Box, Typography, Button, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Chip, Tabs, Tab, TextField, MenuItem, CircularProgress, Alert, Dialog, DialogTitle, DialogContent, DialogActions, Card, Stack } from '@mui/material';
import FingerprintIcon from '@mui/icons-material/Fingerprint';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import DeleteIcon from '@mui/icons-material/Delete';
import { useGetAttendanceQuery, useGetStaffSalaryQuery, useRegisterUserMutation, useGetStaffListQuery, useDeleteStaffMutation, useEditStaffMutation, useAddManualAttendanceMutation } from '../store/apiSlice';
import EditIcon from '@mui/icons-material/Edit';
import { useResponsive } from '../utils/responsive';


const ALL_TABS = [
  { id: '/', label: 'Dashboard' },
  { id: '/live-feed', label: 'Live Feed' },
  { id: '/log-book', label: 'Log Book' },
  { id: '/crm', label: 'Enquiries Pipeline' },
  { id: '/projects', label: 'Active Work Orders' },
  { id: '/inventory', label: 'Inventory' },
  { id: '/machines', label: 'Machine Master' },
  { id: '/dispatch', label: 'Dispatch & Packing' },
  { id: '/in-out-ledger', label: 'In/Out Ledger' },
  { id: '/waste-ledger', label: 'Waste Ledger' },
  { id: '/hr', label: 'HR & Payroll' },
];

const HR: React.FC = () => {
  const { isMobile, isCompact } = useResponsive();
  const [tab, setTab] = useState(0);
  const { data: attendance, isLoading: attLoading } = useGetAttendanceQuery();
  const { data: staff, isLoading: staffLoading, refetch: refetchStaff } = useGetStaffSalaryQuery();
  const { data: staffList, isLoading: staffListLoading, refetch: refetchStaffList } = useGetStaffListQuery();
  const [registerUser, { isLoading: registering }] = useRegisterUserMutation();
  const [deleteStaff, { isLoading: deleting }] = useDeleteStaffMutation();

  const [staffData, setStaffData] = useState({ name: '', email: '', staffId: '', password: '', role: 'worker', department: '', allowedTabs: [] as string[] });
  const [successMsg, setSuccessMsg] = useState('');
  const [editStaff] = useEditStaffMutation();
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editingStaffData, setEditingStaffData] = useState<any>(null);
  const [addManualAttendance, { isLoading: addingManualAtt }] = useAddManualAttendanceMutation();
  const [manualAttDialogOpen, setManualAttDialogOpen] = useState(false);
  const [manualAttData, setManualAttData] = useState({ userId: '', checkIn: '', checkOut: '' });

  const handleManualAttSubmit = async () => {
    try {
      await addManualAttendance(manualAttData).unwrap();
      setSuccessMsg('Manual attendance added successfully!');
      setManualAttDialogOpen(false);
      setManualAttData({ userId: '', checkIn: '', checkOut: '' });
      refetchStaff();
    } catch (err) {
      console.error(err);
      alert('Error adding manual attendance');
    }
  };

  const handleCheckIn = async () => {
    try {
      const token = localStorage.getItem('token');
      await fetch('/api/hr/attendance/checkin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ gpsLocation: 'Office', photoUrl: '' })
      });
      window.location.reload();
    } catch (err) {
      console.error('Check-in failed', err);
    }
  };

  const ALL_OPERATIONAL_MODULES = [
    '/',
    '/live-feed',
    '/log-book',
    '/pieces',
    '/crm',
    '/projects',
    '/in-out-ledger',
    '/vendors',
    '/vendor-ledger',
    '/inventory',
    '/waste-ledger',
    '/machines',
    '/maintenance',
    '/cash-book',
    '/dispatch',
    '/hr'
  ];

  const handleCreateStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      // Admin and Manager get full ERP access (empty modulesAccess array)
      // Employee gets all operational modules by default
      const finalModules = (staffData.role === 'admin' || staffData.role === 'manager') 
        ? [] 
        : (staffData.role === 'employee' ? ALL_OPERATIONAL_MODULES : []);

      await registerUser({
        ...staffData,
        modulesAccess: finalModules
      }).unwrap();
      setSuccessMsg(`Staff ${staffData.name} created successfully! They can now login with Staff ID: ${staffData.staffId}`);
      setStaffData({ name: '', email: '', staffId: '', password: '', role: 'worker', department: '', allowedTabs: [] });
      refetchStaff();
      refetchStaffList();
    } catch (err) {
      console.error(err);
      alert('Error creating staff');
    }
  };

  const handleDeleteStaff = async (id: string, name: string) => {
    if (window.confirm(`Are you sure you want to delete ${name}? This action cannot be undone.`)) {
      try {
        await deleteStaff(id).unwrap();
        setSuccessMsg(`Staff ${name} deleted successfully!`);
        refetchStaff();
        refetchStaffList();
      } catch (err) {
        console.error(err);
        alert('Error deleting staff');
      }
    }
  };

  const handleEditClick = (staff: any) => {
    setEditingStaffData({ id: staff.id, name: staff.name, staffId: staff.staffId || '', role: staff.role, department: staff.department || '', password: '', allowedTabs: staff.allowedTabs || [], modulesAccess: staff.modulesAccess || [] });
    setEditDialogOpen(true);
  };

  const handleUpdateStaff = async () => {
    try {
      const finalModules = (editingStaffData.role === 'admin' || editingStaffData.role === 'manager')
        ? []
        : (editingStaffData.modulesAccess && editingStaffData.modulesAccess.length > 0 
            ? editingStaffData.modulesAccess 
            : ALL_OPERATIONAL_MODULES);

      await editStaff({ id: editingStaffData.id, data: { ...editingStaffData, modulesAccess: finalModules } }).unwrap();
      setSuccessMsg(`Staff ${editingStaffData.name} updated successfully!`);
      setEditDialogOpen(false);
      refetchStaffList();
    } catch (err) {
      console.error(err);
      alert('Error updating staff');
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1.5, mb: 3 }}>
        <Typography variant="h4" fontWeight="bold" sx={{ fontSize: { xs: '1.5rem', sm: '2.125rem' } }}>HR &amp; Payroll</Typography>
        <Button variant="contained" color="primary" startIcon={<FingerprintIcon />} onClick={handleCheckIn} sx={{ width: { xs: '100%', sm: 'auto' } }}>
          Mark Attendance (Check-in)
        </Button>
      </Box>

      <Paper sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs value={tab} onChange={(e, v) => setTab(v)} variant="scrollable" scrollButtons="auto">
          <Tab label="Manage Staff" />
        </Tabs>
      </Paper>

      {tab === 0 && (
        <>
        <Paper elevation={0} sx={{ p: { xs: 2, sm: 3, md: 4 }, border: '1px solid', borderColor: 'divider', borderRadius: 2, maxWidth: 680 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1.5, mb: 3 }}>
            <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <PersonAddIcon /> Create New Staff
            </Typography>
            <Button variant="outlined" color="primary" onClick={() => setManualAttDialogOpen(true)} sx={{ width: { xs: '100%', sm: 'auto' } }}>
              + Manual Attendance
            </Button>
          </Box>
          
          {successMsg && <Alert severity="success" sx={{ mb: 3 }}>{successMsg}</Alert>}
          
          <Box component="form" onSubmit={handleCreateStaff} sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
            <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 2 }}>
              <TextField 
                label="Full Name" fullWidth required 
                value={staffData.name} onChange={(e) => setStaffData({...staffData, name: e.target.value})}
              />
              <TextField 
                label="Username / Staff ID" fullWidth required 
                value={staffData.staffId} onChange={(e) => setStaffData({...staffData, staffId: e.target.value})}
              />
            </Box>
            
            <Box sx={{ display: 'flex', gap: 2 }}>
              <TextField 
                label="Password" fullWidth required type="password"
                value={staffData.password} onChange={(e) => setStaffData({...staffData, password: e.target.value})}
              />
            </Box>

            <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 2 }}>
              <TextField 
                label="Role" fullWidth select required
                value={staffData.role} onChange={(e) => setStaffData({...staffData, role: e.target.value})}
              >
                <MenuItem value="worker">Worker</MenuItem>
                <MenuItem value="employee">Employee</MenuItem>
                <MenuItem value="manager">Manager</MenuItem>
                <MenuItem value="admin">Admin</MenuItem>
              </TextField>
              <TextField 
                label="Department" fullWidth 
                value={staffData.department} onChange={(e) => setStaffData({...staffData, department: e.target.value})}
              />
            </Box>

            <Button type="submit" variant="contained" color="primary" size="large" disabled={registering}>
              {registering ? <CircularProgress size={24} /> : 'Create Staff Profile'}
            </Button>
          </Box>
        </Paper>
        <Box mt={4}>
          <Typography variant="h6" mb={2}>All Staff Members</Typography>
          {isCompact ? (
            <Stack spacing={1.5}>
              {staffListLoading ? (
                <Paper elevation={0} sx={{ p: 3, textAlign: 'center', border: '1px solid', borderColor: 'divider', borderRadius: 2 }}>
                  <Typography color="text.secondary">Loading...</Typography>
                </Paper>
              ) : staffList?.length === 0 ? (
                <Paper elevation={0} sx={{ p: 3, textAlign: 'center', border: '1px solid', borderColor: 'divider', borderRadius: 2 }}>
                  <Typography color="text.secondary">No staff found.</Typography>
                </Paper>
              ) : (
                staffList?.map((s: any) => (
                  <Card key={s.id} elevation={0} sx={{ p: 2, border: '1px solid', borderColor: 'divider', borderRadius: 2.5 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 1, mb: 1 }}>
                      <Box sx={{ minWidth: 0 }}>
                        <Typography fontWeight="bold" sx={{ wordBreak: 'break-word' }}>{s.name}</Typography>
                        <Typography variant="caption" color="text.secondary">
                          ID: {s.staffId || '-'} • Dept: {s.department || '-'}
                        </Typography>
                      </Box>
                      <Chip size="small" label={s.role} color={s.role === 'admin' ? 'secondary' : 'default'} sx={{ flexShrink: 0 }} />
                    </Box>
                    <Box sx={{ display: 'flex', gap: 1, pt: 1.25, borderTop: '1px solid', borderColor: 'divider' }}>
                      <Button 
                        color="primary" 
                        variant="outlined" 
                        size="small" 
                        startIcon={<EditIcon />}
                        onClick={() => handleEditClick(s)}
                        sx={{ flex: 1 }}
                      >
                        Edit
                      </Button>
                      <Button 
                        color="error" 
                        variant="outlined" 
                        size="small" 
                        startIcon={<DeleteIcon />}
                        disabled={deleting}
                        onClick={() => handleDeleteStaff(s.id, s.name)}
                        sx={{ flex: 1 }}
                      >
                        Delete
                      </Button>
                    </Box>
                  </Card>
                ))
              )}
            </Stack>
          ) : (
            <TableContainer component={Paper} elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 2 }}>
              <Table sx={{ minWidth: 560 }}>
                <TableHead sx={{ backgroundColor: 'secondary.main' }}>
                  <TableRow>
                    <TableCell><strong>Staff ID</strong></TableCell>
                    <TableCell><strong>Name</strong></TableCell>
                    <TableCell><strong>Role</strong></TableCell>
                    <TableCell><strong>Department</strong></TableCell>
                    <TableCell><strong>Actions</strong></TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {staffListLoading ? (
                    <TableRow><TableCell colSpan={5} align="center">Loading...</TableCell></TableRow>
                  ) : staffList?.length === 0 ? (
                    <TableRow><TableCell colSpan={5} align="center">No staff found.</TableCell></TableRow>
                  ) : (
                    staffList?.map((s: any) => (
                      <TableRow key={s.id} hover>
                        <TableCell>{s.staffId || '-'}</TableCell>
                        <TableCell>{s.name}</TableCell>
                        <TableCell><Chip size="small" label={s.role} color={s.role === 'admin' ? 'secondary' : 'default'} /></TableCell>
                        <TableCell>{s.department || '-'}</TableCell>
                        <TableCell>
                          <Box sx={{ display: 'flex', gap: 1 }}>
                            <Button 
                              color="primary" 
                              variant="outlined" 
                              size="small" 
                              startIcon={<EditIcon />}
                              onClick={() => handleEditClick(s)}
                            >
                              Edit
                            </Button>
                            <Button 
                              color="error" 
                              variant="outlined" 
                              size="small" 
                              startIcon={<DeleteIcon />}
                              disabled={deleting}
                              onClick={() => handleDeleteStaff(s.id, s.name)}
                            >
                              Delete
                            </Button>
                          </Box>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </Box>
        
        {/* Edit Staff Dialog */}
        <Dialog open={editDialogOpen} onClose={() => setEditDialogOpen(false)} maxWidth="sm" fullWidth fullScreen={isMobile} slotProps={{ paper: { sx: { borderRadius: { xs: 0, sm: 3 } } } }}>
          <DialogTitle>Edit Staff</DialogTitle>
          <DialogContent dividers>
            {editingStaffData && (
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, mt: 1 }}>
                <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 2 }}>
                  <TextField 
                    label="Full Name" fullWidth required 
                    value={editingStaffData.name} onChange={(e) => setEditingStaffData({...editingStaffData, name: e.target.value})}
                  />
                  <TextField 
                    label="Staff ID" fullWidth required 
                    value={editingStaffData.staffId} onChange={(e) => setEditingStaffData({...editingStaffData, staffId: e.target.value})}
                  />
                </Box>
                <TextField 
                  label="New Password (leave blank to keep current)" fullWidth type="password"
                  value={editingStaffData.password} onChange={(e) => setEditingStaffData({...editingStaffData, password: e.target.value})}
                  helperText="Only fill this if you want to change their password."
                />
                <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 2 }}>
                  <TextField 
                    label="Role" fullWidth select required
                    value={editingStaffData.role} onChange={(e) => setEditingStaffData({...editingStaffData, role: e.target.value})}
                  >
                    <MenuItem value="worker">Worker</MenuItem>
                    <MenuItem value="employee">Employee</MenuItem>
                    <MenuItem value="manager">Manager</MenuItem>
                    <MenuItem value="admin">Admin</MenuItem>
                  </TextField>
                  <TextField 
                    label="Department" fullWidth 
                    value={editingStaffData.department} onChange={(e) => setEditingStaffData({...editingStaffData, department: e.target.value})}
                  />
                </Box>
              </Box>
            )}
          </DialogContent>
          <DialogActions sx={{ p: 2, flexWrap: 'wrap', gap: 1 }}>
            <Button onClick={() => setEditDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleUpdateStaff} variant="contained" color="primary">Save Changes</Button>
          </DialogActions>
        </Dialog>
        {/* Manual Attendance Dialog */}
        <Dialog open={manualAttDialogOpen} onClose={() => setManualAttDialogOpen(false)} maxWidth="sm" fullWidth fullScreen={isMobile} slotProps={{ paper: { sx: { borderRadius: { xs: 0, sm: 3 } } } }}>
          <DialogTitle>Manual Attendance (Admin)</DialogTitle>
          <DialogContent dividers>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, mt: 1 }}>
              <TextField 
                label="Staff Member" fullWidth select required
                value={manualAttData.userId} onChange={(e) => setManualAttData({...manualAttData, userId: e.target.value})}
              >
                {staffList?.map((s: any) => (
                  <MenuItem key={s.id} value={s.id}>{s.name} ({s.role})</MenuItem>
                ))}
              </TextField>
              <TextField 
                label="Check-In Time (e.g. 2026-08-15T09:00)" fullWidth required type="datetime-local" slotProps={{ inputLabel: { shrink: true } }}
                value={manualAttData.checkIn} onChange={(e) => setManualAttData({...manualAttData, checkIn: e.target.value})}
              />
              <TextField 
                label="Check-Out Time (Optional)" fullWidth type="datetime-local" slotProps={{ inputLabel: { shrink: true } }}
                value={manualAttData.checkOut} onChange={(e) => setManualAttData({...manualAttData, checkOut: e.target.value})}
              />
            </Box>
          </DialogContent>
          <DialogActions sx={{ p: 2, flexWrap: 'wrap', gap: 1 }}>
            <Button onClick={() => setManualAttDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleManualAttSubmit} variant="contained" color="primary" disabled={!manualAttData.userId || !manualAttData.checkIn || addingManualAtt}>
              {addingManualAtt ? 'Saving...' : 'Save Attendance'}
            </Button>
          </DialogActions>
        </Dialog>
        </>
      )}
    </Box>
  );
};

export default HR;
