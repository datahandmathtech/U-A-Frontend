import React, { useState } from 'react';
import { Box, Typography, Button, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Chip, Dialog, DialogTitle, DialogContent, DialogActions, TextField, MenuItem, Tabs, Tab, Card, Stack, IconButton } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import CloseIcon from '@mui/icons-material/Close';
import { useGetWorkOrdersQuery, useGetProjectsQuery, useGetMachinesQuery, useGetProductionLogsQuery, useCreateProductionLogMutation, useUpdateProductionLogMutation, useGetMachineLogsQuery, useGetApprovedLogsQuery } from '../store/apiSlice';
import { useResponsive } from '../utils/responsive';

const Production: React.FC = () => {
  const { isMobile, isCompact } = useResponsive();
  const [tab, setTab] = useState(0);
  const { data: workOrders, isLoading: workOrdersLoading, refetch: refetchWorkOrders } = useGetWorkOrdersQuery(undefined);
  const { data: logs, isLoading: logsLoading, refetch: refetchLogs } = useGetProductionLogsQuery(undefined);
  const { data: machineLogs, isLoading: machineLogsLoading } = useGetMachineLogsQuery(undefined);
  const { data: projects } = useGetProjectsQuery();
  const { data: machines } = useGetMachinesQuery();
  const { data: approvedLogs } = useGetApprovedLogsQuery();
  
  const [createLog] = useCreateProductionLogMutation();
  const [updateLog] = useUpdateProductionLogMutation();

  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({ projectId: '', stage: 'cutting', machineId: '', remarks: '' });
  
  const [completeOpen, setCompleteOpen] = useState(false);
  const [completeData, setCompleteData] = useState({ id: '', quantityProduced: '', remarks: '' });

  const activeWorkOrders = projects?.filter((p: any) => ['shop_drawing', 'work_order', 'production', 'material_planning'].includes(p.status)) || [];
  const activeMachines = machines?.filter((m: any) => m.status === 'active') || [];

  const handleOpen = () => setOpen(true);
  const handleClose = () => {
    setOpen(false);
    setFormData({ projectId: '', stage: 'cutting', machineId: '', remarks: '' });
  };

  const handleOpenComplete = (log: any) => {
    setCompleteData({ id: log.id, quantityProduced: '', remarks: log.remarks || '' });
    setCompleteOpen(true);
  };

  const handleCompleteSubmit = async () => {
    try {
      await updateLog({ 
        id: completeData.id, 
        data: { 
          quantityProduced: completeData.quantityProduced, 
          remarks: completeData.remarks 
        } 
      }).unwrap();
      setCompleteOpen(false);
      refetchLogs();
    } catch (err) {
      console.error('Failed to complete production log', err);
    }
  };

  const handleSubmit = async () => {
    try {
      await createLog(formData).unwrap();
      handleClose();
      refetchLogs();
    } catch (err) {
      console.error('Failed to create production log', err);
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2, mb: 3 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 'bold', fontSize: { xs: '1.35rem', sm: '2rem' } }}>Production Management</Typography>
          <Typography variant="body2" color="textSecondary">Track daily stages or view overall active work orders.</Typography>
        </Box>
        {tab === 0 && (
          <Button variant="contained" color="primary" startIcon={<PlayArrowIcon />} onClick={handleOpen} sx={{ borderRadius: 8, width: { xs: '100%', sm: 'auto' } }}>
            Start New Stage
          </Button>
        )}
      </Box>

      <Paper sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs value={tab} onChange={(e, v) => setTab(v)} variant="scrollable" scrollButtons="auto" allowScrollButtonsMobile>
          <Tab label="Supervisor Logbook" />
          <Tab label="Active Work Orders" />
          <Tab label="Worker Machine Logs" />
          <Tab label="Material Tracking (IN/OUT)" />
        </Tabs>
      </Paper>

      {tab === 0 && (
        isCompact ? (
          <Stack spacing={1.5}>
            {logsLoading ? (
              <Paper elevation={0} sx={{ p: 3, textAlign: 'center', border: '1px solid', borderColor: 'divider', borderRadius: 3 }}>Loading Supervisor Logbook...</Paper>
            ) : logs?.length === 0 ? (
              <Paper elevation={0} sx={{ p: 3, textAlign: 'center', border: '1px solid', borderColor: 'divider', borderRadius: 3 }}>No production logs found.</Paper>
            ) : (
              logs?.map((log: any) => (
                <Card key={log.id} elevation={0} sx={{ p: 1.75, borderRadius: 3, border: '1px solid', borderColor: 'divider', bgcolor: log.status === 'completed' ? 'rgba(76, 175, 80, 0.04)' : '#FFFFFF' }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 1 }}>
                    <Box sx={{ minWidth: 0, flex: 1 }}>
                      <Typography sx={{ fontWeight: 800, color: 'primary.main' }}>{log.project?.projectId || log.projectId}</Typography>
                      <Typography variant="caption" sx={{ display: 'block', fontWeight: 600 }}>{log.project?.name || 'Unknown Project'}</Typography>
                    </Box>
                    <Chip label={log.status.toUpperCase()} color={log.status === 'in_progress' ? 'warning' : 'success'} size="small" sx={{ fontWeight: 'bold' }} />
                  </Box>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75, mt: 1 }}>
                    <Chip label={log.stage.toUpperCase()} color="secondary" size="small" sx={{ fontWeight: 'bold' }} />
                    <Chip label={log.machine?.name || 'Manual Labor'} size="small" variant="outlined" />
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1, mt: 1.25 }}>
                    <Typography variant="caption" color="textSecondary">
                      {new Date(log.startTime).toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: '2-digit' })} • {new Date(log.startTime).toLocaleTimeString()}
                    </Typography>
                    {log.status === 'completed' ? (
                      <Typography variant="body2" sx={{ fontWeight: 'bold', color: 'success.main' }}>{log.quantityProduced} Sq.Ft.</Typography>
                    ) : (
                      <Typography variant="caption" color="textSecondary">Output Pending</Typography>
                    )}
                  </Box>
                  {log.remarks && (
                    <Typography variant="caption" color="textSecondary" sx={{ display: 'block', mt: 0.75 }}>{log.remarks}</Typography>
                  )}
                  {log.status === 'in_progress' && (
                    <Button size="small" fullWidth variant="contained" color="success" startIcon={<CheckCircleIcon />} onClick={() => handleOpenComplete(log)} sx={{ borderRadius: 6, mt: 1.25 }}>
                      Record Output
                    </Button>
                  )}
                </Card>
              ))
            )}
          </Stack>
        ) : (
        <TableContainer component={Paper} elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 4 }}>
          <Table sx={{ minWidth: 780 }}>
            <TableHead sx={{ backgroundColor: 'rgba(0,0,0,0.02)' }}>
              <TableRow>
                <TableCell><strong>Work Order</strong></TableCell>
                <TableCell><strong>Stage</strong></TableCell>
                <TableCell><strong>Status</strong></TableCell>
                <TableCell><strong>Start Time</strong></TableCell>
                <TableCell><strong>Machine/Worker</strong></TableCell>
                <TableCell><strong>Output (Sq.Ft.)</strong></TableCell>
                <TableCell><strong>Remarks</strong></TableCell>
                <TableCell align="right"><strong>Actions</strong></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {logsLoading ? (
                <TableRow><TableCell colSpan={8} align="center" sx={{ p: 3 }}>Loading Supervisor Logbook...</TableCell></TableRow>
              ) : logs?.length === 0 ? (
                <TableRow><TableCell colSpan={8} align="center" sx={{ p: 3 }}>No production logs found.</TableCell></TableRow>
              ) : (
                logs?.map((log: any) => (
                  <TableRow key={log.id} hover sx={{ bgcolor: log.status === 'completed' ? 'rgba(76, 175, 80, 0.04)' : 'inherit' }}>
                    <TableCell>
                      <Typography sx={{ fontWeight: 'bold', color: 'primary.main' }}>{log.project?.projectId || log.projectId}</Typography>
                      <Typography variant="caption">{log.project?.name || 'Unknown Project'}</Typography>
                    </TableCell>
                    <TableCell>
                      <Chip 
                        label={log.stage.toUpperCase()} 
                        color="secondary"
                        size="small" 
                        sx={{ fontWeight: 'bold', letterSpacing: 0.5 }}
                      />
                    </TableCell>
                    <TableCell>
                      <Chip 
                        label={log.status.toUpperCase()} 
                        color={log.status === 'in_progress' ? 'warning' : 'success'} 
                        size="small" 
                        sx={{ fontWeight: 'bold' }}
                      />
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">{new Date(log.startTime).toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: '2-digit' })}</Typography>
                      <Typography variant="caption" color="textSecondary">{new Date(log.startTime).toLocaleTimeString()}</Typography>
                    </TableCell>
                    <TableCell>{log.machine?.name || 'Manual Labor'}</TableCell>
                    <TableCell>
                      {log.status === 'completed' ? (
                        <Typography sx={{ fontWeight: 'bold', color: 'success.main' }}>{log.quantityProduced} Sq.Ft.</Typography>
                      ) : (
                        <Typography variant="body2" color="textSecondary">Pending</Typography>
                      )}
                    </TableCell>
                    <TableCell sx={{ maxWidth: 200, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {log.remarks || '-'}
                    </TableCell>
                    <TableCell align="right">
                      {log.status === 'in_progress' && (
                        <Button 
                          size="small" 
                          variant="contained" 
                          color="success" 
                          startIcon={<CheckCircleIcon />}
                          onClick={() => handleOpenComplete(log)}
                          sx={{ borderRadius: 6 }}
                        >
                          Record Output
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
        )
      )}

      {tab === 1 && (
        isCompact ? (
          <Stack spacing={1.5}>
            {workOrdersLoading ? (
              <Paper elevation={0} sx={{ p: 3, textAlign: 'center', border: '1px solid', borderColor: 'divider', borderRadius: 3 }}>Loading Active Work Orders...</Paper>
            ) : workOrders?.length === 0 ? (
              <Paper elevation={0} sx={{ p: 3, textAlign: 'center', border: '1px solid', borderColor: 'divider', borderRadius: 3 }}>No active work orders found.</Paper>
            ) : (
              workOrders?.map((wo: any) => (
                <Card key={wo.id} elevation={0} sx={{ p: 1.75, borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 1 }}>
                    <Box sx={{ minWidth: 0, flex: 1 }}>
                      <Typography sx={{ fontWeight: 'bold', color: 'primary.main' }}>{wo.projectId}</Typography>
                      <Typography variant="body2">{wo.clientDemand}</Typography>
                    </Box>
                    <Chip label={wo.status} color={wo.status === 'In Progress' ? 'warning' : 'success'} size="small" sx={{ fontWeight: 'bold' }} />
                  </Box>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 1, alignItems: 'center' }}>
                    <Chip label={wo.machinesUsed} size="small" />
                    <Typography variant="caption" sx={{ fontWeight: 'bold' }}>{wo.totalUsageTime}</Typography>
                  </Box>
                  <Typography variant="caption" color="textSecondary" sx={{ display: 'block', mt: 0.75 }}>
                    {wo.dateRange} • {wo.startTime && wo.endTime ? `${new Date(wo.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - ${new Date(wo.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}` : 'N/A'}
                  </Typography>
                </Card>
              ))
            )}
          </Stack>
        ) : (
        <TableContainer component={Paper} elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 4 }}>
          <Table>
            <TableHead sx={{ backgroundColor: 'rgba(0,0,0,0.02)' }}>
              <TableRow>
                <TableCell><strong>Client's Demand</strong></TableCell>
                <TableCell><strong>Machine Used</strong></TableCell>
                <TableCell><strong>Time (Start - End)</strong></TableCell>
                <TableCell><strong>Date Range</strong></TableCell>
                <TableCell><strong>Total Usage Time</strong></TableCell>
                <TableCell><strong>Status</strong></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {workOrdersLoading ? (
                <TableRow><TableCell colSpan={6} align="center" sx={{ p: 3 }}>Loading Active Work Orders...</TableCell></TableRow>
              ) : workOrders?.length === 0 ? (
                <TableRow><TableCell colSpan={6} align="center" sx={{ p: 3 }}>No active work orders found.</TableCell></TableRow>
              ) : (
                workOrders?.map((wo: any) => (
                  <TableRow key={wo.id} hover>
                    <TableCell>
                      <Typography sx={{ fontWeight: 'bold', color: 'primary.main' }}>{wo.projectId}</Typography>
                      <Typography variant="body2">{wo.clientDemand}</Typography>
                    </TableCell>
                    <TableCell>
                      <Chip label={wo.machinesUsed} color="default" size="small" />
                    </TableCell>
                    <TableCell>
                      {wo.startTime && wo.endTime ? (
                        <Typography variant="body2">
                          {new Date(wo.startTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})} - {new Date(wo.endTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                        </Typography>
                      ) : 'N/A'}
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">{wo.dateRange}</Typography>
                    </TableCell>
                    <TableCell>
                      <Typography sx={{ fontWeight: 'bold' }}>{wo.totalUsageTime}</Typography>
                    </TableCell>
                    <TableCell>
                      <Chip 
                        label={wo.status} 
                        color={wo.status === 'In Progress' ? 'warning' : 'success'} 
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
        )
      )}

      {tab === 2 && (
        isCompact ? (
          <Stack spacing={1.5}>
            {machineLogsLoading ? (
              <Paper elevation={0} sx={{ p: 3, textAlign: 'center', border: '1px solid', borderColor: 'divider', borderRadius: 3 }}>Loading Machine Logs...</Paper>
            ) : machineLogs?.length === 0 ? (
              <Paper elevation={0} sx={{ p: 3, textAlign: 'center', border: '1px solid', borderColor: 'divider', borderRadius: 3 }}>No machine logs found.</Paper>
            ) : (
              machineLogs?.map((log: any) => (
                <Card key={log.id} elevation={0} sx={{ p: 1.75, borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 1 }}>
                    <Box sx={{ minWidth: 0, flex: 1 }}>
                      <Typography fontWeight="bold" color="primary.main">{log.project?.name || 'N/A'}</Typography>
                      <Typography variant="caption" color="textSecondary">{log.machine?.name} • {log.operator?.name || 'N/A'}</Typography>
                    </Box>
                    <Chip label={log.status.toUpperCase()} color={log.status === 'active' ? 'warning' : 'success'} size="small" sx={{ fontWeight: 'bold' }} />
                  </Box>
                  <Typography variant="caption" sx={{ display: 'block', mt: 1 }}>
                    In: {new Date(log.startTime).toLocaleString('en-GB')}
                  </Typography>
                  <Typography variant="caption" sx={{ display: 'block' }}>
                    Out: {log.endTime ? new Date(log.endTime).toLocaleString('en-GB') : '-'} ({log.endTime ? `${((new Date(log.endTime).getTime() - new Date(log.startTime).getTime()) / (1000 * 60 * 60)).toFixed(2)} Hrs` : 'Running'})
                  </Typography>
                  {log.remarks && <Typography variant="caption" color="textSecondary" sx={{ display: 'block', mt: 0.5 }}>{log.remarks}</Typography>}
                </Card>
              ))
            )}
          </Stack>
        ) : (
        <TableContainer component={Paper} elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 4 }}>
          <Table>
            <TableHead sx={{ backgroundColor: 'rgba(0,0,0,0.02)' }}>
              <TableRow>
                <TableCell><strong>Project Name</strong></TableCell>
                <TableCell><strong>Machine Name</strong></TableCell>
                <TableCell><strong>Operator</strong></TableCell>
                <TableCell><strong>Punch In</strong></TableCell>
                <TableCell><strong>Punch Out</strong></TableCell>
                <TableCell><strong>Total Hours</strong></TableCell>
                <TableCell><strong>Status</strong></TableCell>
                <TableCell><strong>Work Report</strong></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {machineLogsLoading ? (
                <TableRow><TableCell colSpan={8} align="center" sx={{ p: 3 }}>Loading Machine Logs...</TableCell></TableRow>
              ) : machineLogs?.length === 0 ? (
                <TableRow><TableCell colSpan={8} align="center" sx={{ p: 3 }}>No machine logs found.</TableCell></TableRow>
              ) : (
                machineLogs?.map((log: any) => (
                  <TableRow key={log.id} hover>
                    <TableCell><Typography fontWeight="bold" color="primary.main">{log.project?.name || 'N/A'}</Typography></TableCell>
                    <TableCell>{log.machine?.name}</TableCell>
                    <TableCell>{log.operator?.name || 'N/A'}</TableCell>
                    <TableCell>{new Date(log.startTime).toLocaleString('en-GB')}</TableCell>
                    <TableCell>{log.endTime ? new Date(log.endTime).toLocaleString('en-GB') : '-'}</TableCell>
                    <TableCell>
                      {log.endTime 
                        ? ((new Date(log.endTime).getTime() - new Date(log.startTime).getTime()) / (1000 * 60 * 60)).toFixed(2) + ' Hrs'
                        : '-'}
                    </TableCell>
                    <TableCell>
                      <Chip 
                        label={log.status.toUpperCase()} 
                        color={log.status === 'active' ? 'warning' : 'success'} 
                        size="small" 
                        sx={{ fontWeight: 'bold' }} 
                      />
                    </TableCell>
                    <TableCell>{log.remarks || '-'}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
        )
      )}

      {/* Tab 3: Material Tracking (IN/OUT) */}
      {tab === 3 && (
        isCompact ? (
          <Stack spacing={1.5}>
            {approvedLogs?.length ? approvedLogs.map((log: any) => (
              <Card key={log.id} elevation={0} sx={{ p: 1.75, borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1 }}>
                  <Chip label={log.transactionType === 'OUT' ? 'OUT (Given)' : 'IN (Received)'} color={log.transactionType === 'OUT' ? 'warning' : 'info'} size="small" sx={{ fontWeight: 'bold' }} />
                  <Typography variant="caption" color="textSecondary">
                    {new Date(log.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: '2-digit' })}
                  </Typography>
                </Box>
                <Typography variant="subtitle2" fontWeight="bold" sx={{ mt: 1 }}>{log.stage}</Typography>
                <Typography variant="caption" color="textSecondary" sx={{ display: 'block' }}>
                  Project: {log.project?.projectId || 'Unassigned'} • Worker: {log.worker?.name || 'Unknown'} • Qty: {log.quantityProduced} pcs
                </Typography>
              </Card>
            )) : (
              <Paper elevation={0} sx={{ p: 4, textAlign: 'center', border: '1px solid', borderColor: 'divider', borderRadius: 3 }}>No approved material logs yet.</Paper>
            )}
          </Stack>
        ) : (
        <TableContainer component={Paper} elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 4 }}>
          <Table>
            <TableHead sx={{ backgroundColor: 'rgba(0,0,0,0.02)' }}>
              <TableRow>
                <TableCell><strong>Transaction</strong></TableCell>
                <TableCell><strong>Stage / Process</strong></TableCell>
                <TableCell><strong>Project</strong></TableCell>
                <TableCell><strong>Worker</strong></TableCell>
                <TableCell><strong>Quantity (Pieces)</strong></TableCell>
                <TableCell><strong>Date Approved</strong></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {approvedLogs?.length ? approvedLogs.map((log: any) => (
                <TableRow key={log.id} hover>
                  <TableCell>
                    <Chip 
                      label={log.transactionType === 'OUT' ? 'OUT (Given)' : 'IN (Received)'} 
                      color={log.transactionType === 'OUT' ? 'warning' : 'info'} 
                      size="small" 
                      sx={{ fontWeight: 'bold' }} 
                    />
                  </TableCell>
                  <TableCell>{log.stage}</TableCell>
                  <TableCell>
                    {log.project ? (
                      <Typography variant="body2" fontWeight="bold" color="primary">{log.project.projectId}</Typography>
                    ) : (
                      <Typography variant="body2" color="textSecondary">Unassigned</Typography>
                    )}
                  </TableCell>
                  <TableCell>{log.worker?.name || 'Unknown'}</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>{log.quantityProduced}</TableCell>
                  <TableCell>{new Date(log.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: '2-digit' })}</TableCell>
                </TableRow>
              )) : (
                <TableRow>
                  <TableCell colSpan={6} align="center" sx={{ py: 4 }}>No approved material logs yet.</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
        )
      )}

      {/* Start Production Dialog */}
      <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth fullScreen={isMobile} slotProps={{ paper: { sx: { borderRadius: { xs: 0, sm: 4 } } } }}>
        <DialogTitle sx={{ fontWeight: 'bold', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span>Start Production Stage</span>
          {isMobile && <IconButton size="small" onClick={handleClose}><CloseIcon /></IconButton>}
        </DialogTitle>
        <DialogContent dividers>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, mt: 1 }}>
            <TextField
              select
              fullWidth
              label="Select Active Work Order"
              value={formData.projectId}
              onChange={(e) => setFormData({ ...formData, projectId: e.target.value })}
            >
              {activeWorkOrders.map((p: any) => (
                <MenuItem key={p.id} value={p.id}>[{p.projectId || 'WO'}] {p.name}</MenuItem>
              ))}
              {activeWorkOrders.length === 0 && <MenuItem disabled>No Active Work Orders</MenuItem>}
            </TextField>
            <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 2 }}>
              <TextField
                select
                sx={{ flex: 1 }}
                label="Production Stage"
                value={formData.stage}
                onChange={(e) => setFormData({ ...formData, stage: e.target.value })}
              >
                <MenuItem value="cutting">Cutting</MenuItem>
                <MenuItem value="cnc">CNC Routing</MenuItem>
                <MenuItem value="carving">Hand Carving</MenuItem>
                <MenuItem value="inlay">Inlay Work</MenuItem>
                <MenuItem value="polishing">Polishing</MenuItem>
                <MenuItem value="packing">Packing</MenuItem>
              </TextField>
              <TextField
                select
                sx={{ flex: 1 }}
                label="Assign Machine (Optional)"
                value={formData.machineId}
                onChange={(e) => setFormData({ ...formData, machineId: e.target.value })}
              >
                <MenuItem value=""><em>None (Manual Labor)</em></MenuItem>
                {activeMachines.map((m: any) => (
                  <MenuItem key={m.id} value={m.id}>{m.name}</MenuItem>
                ))}
              </TextField>
            </Box>
            <TextField
              fullWidth
              label="Remarks / Instructions"
              multiline
              rows={2}
              value={formData.remarks}
              onChange={(e) => setFormData({ ...formData, remarks: e.target.value })}
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: { xs: 2, sm: 3 }, pt: { xs: 2, sm: 0 }, flexWrap: 'wrap', gap: 1 }}>
          <Button onClick={handleClose} sx={{ width: { xs: '100%', sm: 'auto' } }}>Cancel</Button>
          <Button variant="contained" color="primary" onClick={handleSubmit} disabled={!formData.projectId} sx={{ width: { xs: '100%', sm: 'auto' } }}>Start Stage</Button>
        </DialogActions>
      </Dialog>

      {/* Complete Production Dialog (Record Output) */}
      <Dialog open={completeOpen} onClose={() => setCompleteOpen(false)} maxWidth="xs" fullWidth slotProps={{ paper: { sx: { borderRadius: { xs: 2.5, sm: 4 } } } }}>
        <DialogTitle sx={{ fontWeight: 'bold' }}>Record Daily Output</DialogTitle>
        <DialogContent>
          <Box sx={{ mt: 2, display: 'flex', flexDirection: 'column', gap: 3 }}>
            <Typography variant="body2" color="textSecondary">
              Enter the total work done (in Sq.Ft. or Pieces) during this stage. This will feed into the factory performance reports.
            </Typography>
            <TextField
              fullWidth
              autoFocus
              type="number"
              label="Quantity Produced (Sq.Ft. / Pieces)"
              value={completeData.quantityProduced}
              onChange={(e) => setCompleteData({ ...completeData, quantityProduced: e.target.value })}
            />
            <TextField
              fullWidth
              label="Final Remarks"
              multiline
              rows={2}
              value={completeData.remarks}
              onChange={(e) => setCompleteData({ ...completeData, remarks: e.target.value })}
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: { xs: 2, sm: 3 }, pt: 0, flexWrap: 'wrap', gap: 1 }}>
          <Button onClick={() => setCompleteOpen(false)} sx={{ width: { xs: '100%', sm: 'auto' } }}>Cancel</Button>
          <Button variant="contained" color="success" onClick={handleCompleteSubmit} disabled={!completeData.quantityProduced} sx={{ width: { xs: '100%', sm: 'auto' } }}>End Stage & Save Output</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Production;
