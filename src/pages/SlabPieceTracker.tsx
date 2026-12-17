import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Box, Typography, Button, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, IconButton, Chip, Dialog, DialogTitle, DialogContent, TextField, DialogActions, Select, MenuItem, FormControl, InputLabel, Stack, Card } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import { useGetProjectByIdQuery, useGetSlabsQuery, useAddPiecesMutation, useUpdatePieceMutation, useDeletePieceMutation } from '../store/apiSlice';
import { useResponsive } from '../utils/responsive';

const SlabPieceTracker: React.FC = () => {
  const { isMobile, isCompact } = useResponsive();
  const { id: projectId, slabId } = useParams();
  const navigate = useNavigate();
  const { data: project, isLoading: isProjectLoading } = useGetProjectByIdQuery(projectId as string, { skip: !projectId });
  const { data: slabs, isLoading: isSlabsLoading } = useGetSlabsQuery(projectId as string, { skip: !projectId });
  const [addPieces] = useAddPiecesMutation();
  const [updatePiece] = useUpdatePieceMutation();
  const [deletePiece] = useDeletePieceMutation();
  
  const [addPieceOpen, setAddPieceOpen] = useState(false);
  const [pieceCount, setPieceCount] = useState<number>(1);

  const [editPieceOpen, setEditPieceOpen] = useState(false);
  const [editingPiece, setEditingPiece] = useState<any>(null);
  const [editData, setEditData] = useState({ vendorName: '', stage: '', status: '' });

  const [viewPieceOpen, setViewPieceOpen] = useState(false);
  const [viewingPiece, setViewingPiece] = useState<any>(null);

  if (isProjectLoading || isSlabsLoading) return <Box sx={{ p: 4 }}><Typography>Loading...</Typography></Box>;

  // Find Slab
  const slab = slabs?.find((s: any) => s.id === slabId);

  if (!project || !slab) {
    return (
      <Box sx={{ p: 4 }}>
        <Typography color="error" variant="h6">Slab not found or loading...</Typography>
        <Button startIcon={<ArrowBackIcon />} onClick={() => navigate(-1)} sx={{ mt: 2 }}>Back</Button>
      </Box>
    );
  }

  const handleAddPieces = async () => {
    try {
      await addPieces({ slabId: slab.id, data: { count: pieceCount } }).unwrap();
      setAddPieceOpen(false);
      setPieceCount(1);
    } catch (e) {
      console.error(e);
    }
  };

  const handleEditClick = (p: any, stageName: string) => {
    setEditingPiece(p);
    const STAGES = ['Production', 'Polishing', 'Packing', 'Dispatch'];
    const currentStageIdx = Math.max(0, STAGES.indexOf(p.stage || 'Production'));
    const targetStageIdx = STAGES.indexOf(stageName);

    let vendor = '';
    let status = 'pending';

    if (targetStageIdx < currentStageIdx) {
       const log = p.logs?.find((l: any) => l.stage === stageName);
       if (log) vendor = log.vendorName || '';
       else if (targetStageIdx === 0 && p.vendorName) vendor = p.vendorName;
       status = 'completed';
    } else if (targetStageIdx === currentStageIdx) {
       vendor = p.vendorName || '';
       status = p.status || 'pending';
    }

    setEditData({ vendorName: vendor, stage: stageName, status });
    setEditPieceOpen(true);
  };

  const handleUpdatePiece = async () => {
    try {
      await updatePiece({ id: editingPiece.id, data: editData }).unwrap();
      setEditPieceOpen(false);
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeletePiece = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this piece?')) {
      try {
        await deletePiece(id).unwrap();
      } catch (e) {
        console.error(e);
      }
    }
  };

  return (
    <Box sx={{ width: '100%', px: { xs: 0, sm: 1 }, py: { xs: 1, sm: 2.5 }, margin: 'auto' }}>
      <Button startIcon={<ArrowBackIcon />} onClick={() => navigate(-1)} sx={{ mb: 2 }}>
        Back to Project
      </Button>

      <Typography variant="h4" sx={{ fontWeight: 'bold', mb: 1, fontSize: { xs: '1.35rem', sm: '1.75rem', md: '2rem' }, overflowWrap: 'anywhere' }}>Piece Tracker: {slab.name}</Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 3, overflowWrap: 'anywhere' }}>
        Project: {project.name} | Slab Size: {slab.size || 'N/A'}
      </Typography>

      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1.5, mb: 3 }}>
        <Typography variant="h6" color="text.secondary">
          {slab.pieces?.length || 0} Pieces Total
        </Typography>
        <Button size="medium" variant="contained" color="primary" startIcon={<AddIcon />} onClick={() => setAddPieceOpen(true)} sx={{ borderRadius: 2, width: { xs: '100%', sm: 'auto' } }}>
          Add Pieces
        </Button>
      </Box>
      
      {isCompact ? (
        <Stack spacing={1.5}>
          {slab.pieces?.map((p: any, pIdx: number) => {
            const STAGES = ['Production', 'Polishing', 'Packing', 'Dispatch'];
            const currentStageIdx = Math.max(0, STAGES.indexOf(p.stage || 'Production'));
            return (
              <Card key={pIdx} sx={{ p: 1.75, borderRadius: 3, border: '1px solid #E2E8F0' }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5, gap: 1 }}>
                  <Button
                    variant="text"
                    sx={{ fontWeight: 800, fontSize: '1.05rem', color: 'primary.main', p: 0 }}
                    onClick={() => {
                      setViewingPiece(p);
                      setViewPieceOpen(true);
                    }}
                  >
                    Piece {p.pieceNumber} (History)
                  </Button>
                  <IconButton size="small" aria-label="Delete piece" color="error" onClick={() => handleDeletePiece(p.id)} sx={{ bgcolor: 'rgba(211, 47, 47, 0.08)', minWidth: 36, minHeight: 36 }}>
                    <DeleteIcon fontSize="small" />
                  </IconButton>
                </Box>
                <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 1 }}>
                  {STAGES.map((stageName, stageIdx) => {
                    let status = 'pending';
                    let vendor = '-';
                    if (stageIdx < currentStageIdx) {
                      status = 'completed';
                      const log = p.logs?.find((l: any) => l.stage === stageName);
                      if (log && log.vendorName) vendor = log.vendorName;
                      else if (stageIdx === 0 && p.vendorName && currentStageIdx > 0) vendor = p.vendorName;
                    } else if (stageIdx === currentStageIdx) {
                      status = p.status || 'pending';
                      vendor = p.vendorName || '-';
                    }
                    return (
                      <Paper key={stageName} variant="outlined" sx={{ p: 1.1, borderRadius: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1, bgcolor: '#F8FAFC' }}>
                        <Box sx={{ minWidth: 0, flex: 1 }}>
                          <Typography variant="caption" sx={{ fontWeight: 800, color: '#475569', display: 'block' }}>{stageName}</Typography>
                          {vendor !== '-' && <Typography variant="caption" sx={{ fontWeight: 700, color: 'primary.main', display: 'block' }}>{vendor}</Typography>}
                        </Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, flexShrink: 0 }}>
                          {status === 'completed' && <Chip label="COMPLETED" color="success" size="small" sx={{ fontSize: '0.65rem', height: 20, fontWeight: 'bold' }} />}
                          {status === 'active' && <Chip label="ACTIVE" color="warning" size="small" sx={{ fontSize: '0.65rem', height: 20, fontWeight: 'bold' }} />}
                          {status === 'pending' && <Chip label="PENDING" size="small" variant="outlined" sx={{ color: 'text.secondary', fontSize: '0.65rem', height: 20, fontWeight: 'bold' }} />}
                          <IconButton size="small" aria-label={`Edit ${stageName}`} color="primary" onClick={() => handleEditClick(p, stageName)} sx={{ bgcolor: 'rgba(25, 118, 210, 0.08)', minWidth: 34, minHeight: 34 }}>
                            <EditIcon sx={{ fontSize: '1rem' }} />
                          </IconButton>
                        </Box>
                      </Paper>
                    );
                  })}
                </Box>
              </Card>
            );
          })}
          {(!slab.pieces || slab.pieces.length === 0) && (
            <Paper sx={{ p: 4, textAlign: 'center', borderRadius: 3 }}>
              <Typography color="text.secondary">No pieces added yet.</Typography>
            </Paper>
          )}
        </Stack>
      ) : (
      <TableContainer component={Paper} sx={{ borderRadius: 3, overflowX: 'auto', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
        <Table aria-label="pieces" sx={{ minWidth: 680 }}>
          <TableHead sx={{ bgcolor: 'primary.dark' }}>
            <TableRow>
              <TableCell sx={{ fontWeight: 'bold', py: 2, color: 'white' }}>Piece #</TableCell>
              <TableCell sx={{ fontWeight: 'bold', py: 2, color: 'white' }} align="center">Production</TableCell>
              <TableCell sx={{ fontWeight: 'bold', py: 2, color: 'white' }} align="center">Polishing</TableCell>
              <TableCell sx={{ fontWeight: 'bold', py: 2, color: 'white' }} align="center">Packing</TableCell>
              <TableCell sx={{ fontWeight: 'bold', py: 2, color: 'white' }} align="center">Dispatch</TableCell>
              <TableCell sx={{ fontWeight: 'bold', py: 2, color: 'white' }} align="center">Delete Piece</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {slab.pieces?.map((p: any, pIdx: number) => {
              const currentStageIdx = Math.max(0, ['Production', 'Polishing', 'Packing', 'Dispatch'].indexOf(p.stage || 'Production'));

              const renderStageCell = (stageName: string, stageIdx: number) => {
                let status = 'pending';
                let vendor = '-';

                if (stageIdx < currentStageIdx) {
                  status = 'completed';
                  const log = p.logs?.find((l: any) => l.stage === stageName);
                  if (log && log.vendorName) vendor = log.vendorName;
                  else if (stageIdx === 0 && p.vendorName && currentStageIdx > 0) vendor = p.vendorName; // fallback for legacy data
                } else if (stageIdx === currentStageIdx) {
                  status = p.status || 'pending';
                  vendor = p.vendorName || '-';
                  if (status === 'completed') {
                    // if current stage is completed, it's completed but hasn't moved to next stage yet
                  }
                }

                return (
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1, '&:hover .edit-btn': { opacity: 1 }, minHeight: 40 }}>
                    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0.5, minWidth: 80 }}>
                      {vendor !== '-' && (
                        <Typography variant="caption" sx={{ fontWeight: 'bold', color: 'primary.main' }}>
                          {vendor}
                        </Typography>
                      )}
                      {status === 'completed' && <Chip label="COMPLETED" color="success" size="small" sx={{ fontSize: '0.65rem', height: 20, fontWeight: 'bold' }} />}
                      {status === 'active' && <Chip label="IN PROGRESS" color="warning" size="small" sx={{ fontSize: '0.65rem', height: 20, fontWeight: 'bold' }} />}
                      {status === 'pending' && <Chip label="PENDING" size="small" variant="outlined" sx={{ color: 'text.secondary', fontSize: '0.65rem', height: 20, fontWeight: 'bold' }} />}
                    </Box>
                    <IconButton className="edit-btn" size="small" color="primary" onClick={() => handleEditClick(p, stageName)} sx={{ opacity: { xs: 1, md: 0 }, '@media (hover: none)': { opacity: 1 }, transition: 'opacity 0.2s', bgcolor: 'rgba(25, 118, 210, 0.08)', '&:hover': { bgcolor: 'rgba(25, 118, 210, 0.2)' } }}>
                      <EditIcon sx={{ fontSize: '1rem' }} />
                    </IconButton>
                  </Box>
                );
              };

              return (
                <TableRow key={pIdx} hover sx={{ '&:last-child td': { borderBottom: 0 } }}>
                  <TableCell sx={{ fontWeight: 'bold', borderRight: '1px solid #f0f0f0', width: '12%' }}>
                    <Button 
                      variant="text" 
                      sx={{ fontWeight: 'bold', fontSize: '1.05rem', color: 'primary.main', p: 0, '&:hover': { textDecoration: 'underline', bgcolor: 'transparent' } }}
                      onClick={() => {
                        setViewingPiece(p);
                        setViewPieceOpen(true);
                      }}
                    >
                      Piece {p.pieceNumber}
                    </Button>
                  </TableCell>
                  <TableCell align="center" sx={{ borderRight: '1px solid #f0f0f0', width: '20%' }}>{renderStageCell('Production', 0)}</TableCell>
                  <TableCell align="center" sx={{ borderRight: '1px solid #f0f0f0', width: '20%' }}>{renderStageCell('Polishing', 1)}</TableCell>
                  <TableCell align="center" sx={{ borderRight: '1px solid #f0f0f0', width: '20%' }}>{renderStageCell('Packing', 2)}</TableCell>
                  <TableCell align="center" sx={{ borderRight: '1px solid #f0f0f0', width: '20%' }}>{renderStageCell('Dispatch', 3)}</TableCell>
                  <TableCell align="center" sx={{ width: '8%' }}>
                    <IconButton size="small" color="error" onClick={() => handleDeletePiece(p.id)} sx={{ bgcolor: 'rgba(211, 47, 47, 0.08)', '&:hover': { bgcolor: 'rgba(211, 47, 47, 0.2)' } }}>
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </TableCell>
                </TableRow>
              );
            })}
            {(!slab.pieces || slab.pieces.length === 0) && (
              <TableRow>
                <TableCell colSpan={6} align="center" sx={{ py: 4, color: 'text.secondary' }}>No pieces added yet.</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
      )}

      {/* Dialog for adding pieces */}
      <Dialog open={addPieceOpen} onClose={() => setAddPieceOpen(false)} maxWidth="xs" fullWidth fullScreen={isMobile} slotProps={{ paper: { sx: { borderRadius: { xs: 0, sm: 3 } } } }}>
        <DialogTitle sx={{ fontWeight: 'bold' }}>Add Pieces to {slab.name}</DialogTitle>
        <DialogContent dividers>
          <TextField
            label="Number of Pieces to Add"
            type="number"
            fullWidth
            value={pieceCount}
            onChange={(e) => setPieceCount(Number(e.target.value))}
            sx={{ mt: 1, '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
            slotProps={{ htmlInput: { min: 1 } }}
          />
        </DialogContent>
        <DialogActions sx={{ p: 2, flexDirection: { xs: 'column-reverse', sm: 'row' }, gap: 1 }}>
          <Button onClick={() => setAddPieceOpen(false)} color="inherit" sx={{ width: { xs: '100%', sm: 'auto' } }}>Cancel</Button>
          <Button variant="contained" onClick={handleAddPieces} disabled={pieceCount < 1} sx={{ width: { xs: '100%', sm: 'auto' } }}>Add Pieces</Button>
        </DialogActions>
      </Dialog>

      {/* Dialog for editing piece */}
      <Dialog open={editPieceOpen} onClose={() => setEditPieceOpen(false)} maxWidth="sm" fullWidth fullScreen={isMobile} slotProps={{ paper: { sx: { borderRadius: { xs: 0, sm: 3 } } } }}>
        <DialogTitle sx={{ fontWeight: 'bold' }}>Edit Piece {editingPiece?.pieceNumber}</DialogTitle>
        <DialogContent dividers sx={{ display: 'flex', flexDirection: 'column', gap: { xs: 2, sm: 3 }, pt: 2 }}>
          <FormControl fullWidth sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}>
            <InputLabel>Stage</InputLabel>
            <Select
              label="Stage"
              value={editData.stage}
              onChange={(e) => setEditData({ ...editData, stage: e.target.value })}
            >
              <MenuItem value="Production">Production</MenuItem>
              <MenuItem value="Polishing">Polishing</MenuItem>
              <MenuItem value="Packing">Packing</MenuItem>
              <MenuItem value="Dispatch">Dispatch</MenuItem>
            </Select>
          </FormControl>
          <FormControl fullWidth sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}>
            <InputLabel>Status</InputLabel>
            <Select
              label="Status"
              value={editData.status}
              onChange={(e) => setEditData({ ...editData, status: e.target.value })}
            >
              <MenuItem value="pending">Pending</MenuItem>
              <MenuItem value="active">Active</MenuItem>
              <MenuItem value="completed">Completed</MenuItem>
            </Select>
          </FormControl>
        </DialogContent>
        <DialogActions sx={{ p: 2, flexDirection: { xs: 'column-reverse', sm: 'row' }, gap: 1 }}>
          <Button onClick={() => setEditPieceOpen(false)} color="inherit" sx={{ width: { xs: '100%', sm: 'auto' } }}>Cancel</Button>
          <Button variant="contained" onClick={handleUpdatePiece} sx={{ width: { xs: '100%', sm: 'auto' } }}>Update Piece</Button>
        </DialogActions>
      </Dialog>
      {/* Dialog for viewing piece history perfectly */}
      <Dialog open={viewPieceOpen} onClose={() => setViewPieceOpen(false)} maxWidth="md" fullWidth fullScreen={isMobile} slotProps={{ paper: { sx: { borderRadius: { xs: 0, sm: 3 } } } }}>
        <DialogTitle sx={{ fontWeight: 'bold', bgcolor: 'primary.main', color: 'white' }}>
          Piece Data: Piece {viewingPiece?.pieceNumber}
        </DialogTitle>
        <DialogContent dividers sx={{ p: isMobile ? 1.5 : 0 }}>
          {viewingPiece && viewingPiece.logs && viewingPiece.logs.length > 0 ? (
            isMobile ? (
              <Stack spacing={1.25}>
                {viewingPiece.logs.slice().reverse().map((log: any, idx: number) => (
                  <Paper key={idx} variant="outlined" sx={{ p: 1.5, borderRadius: 2 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1, mb: 0.5 }}>
                      <Typography variant="body2" sx={{ fontWeight: 'bold', color: 'primary.main' }}>{log.stage}</Typography>
                      <Typography variant="caption" color="text.secondary">
                        {new Date(log.endTime).toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                      </Typography>
                    </Box>
                    <Typography variant="caption" sx={{ display: 'block', fontWeight: 600 }}>
                      Operator / Vendor: {log.vendorName || log.operatorId || '-'}
                    </Typography>
                    {log.remarks && (
                      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
                        Remarks: {log.remarks}
                      </Typography>
                    )}
                  </Paper>
                ))}
              </Stack>
            ) : (
            <TableContainer sx={{ overflowX: 'auto' }}>
              <Table sx={{ minWidth: 540 }}>
                <TableHead sx={{ bgcolor: '#f5f5f5' }}>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 'bold' }}>Stage</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>Operator / Vendor</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>Date &amp; Time</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>Remarks</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {viewingPiece.logs.slice().reverse().map((log: any, idx: number) => (
                    <TableRow key={idx}>
                      <TableCell sx={{ fontWeight: 'bold', color: 'primary.main' }}>{log.stage}</TableCell>
                      <TableCell>{log.vendorName || log.operatorId || '-'}</TableCell>
                      <TableCell>{new Date(log.endTime).toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</TableCell>
                      <TableCell>{log.remarks || '-'}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
            )
          ) : (
            <Box sx={{ p: 4, textAlign: 'center' }}>
              <Typography color="text.secondary">No historical data available for this piece yet.</Typography>
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button variant="contained" onClick={() => setViewPieceOpen(false)} sx={{ width: { xs: '100%', sm: 'auto' } }}>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default SlabPieceTracker;
