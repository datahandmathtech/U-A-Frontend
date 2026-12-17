import React, { useState } from 'react';
import { Box, Typography, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, FormControl, InputLabel, Select, MenuItem, Chip, Card, Stack } from '@mui/material';
import { useGetWasteMaterialsQuery } from '../store/apiSlice';
import { useResponsive } from '../utils/responsive';

const WasteLedger = () => {
  const { isCompact } = useResponsive();
  const [selectedMonth, setSelectedMonth] = useState<string>(String(new Date().getMonth() + 1));
  const [selectedYear, setSelectedYear] = useState<string>(String(new Date().getFullYear()));

  const { data: wasteMaterials, isLoading } = useGetWasteMaterialsQuery({ month: selectedMonth, year: selectedYear });

  const months = [
    { value: '1', label: 'January' }, { value: '2', label: 'February' },
    { value: '3', label: 'March' }, { value: '4', label: 'April' },
    { value: '5', label: 'May' }, { value: '6', label: 'June' },
    { value: '7', label: 'July' }, { value: '8', label: 'August' },
    { value: '9', label: 'September' }, { value: '10', label: 'October' },
    { value: '11', label: 'November' }, { value: '12', label: 'December' }
  ];

  const years = ['2023', '2024', '2025', '2026', '2027'];

  return (
    <Box sx={{ p: { xs: 1.5, sm: 2.5, md: 4 }, maxWidth: 1200, margin: '0 auto' }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2, mb: { xs: 2.5, sm: 4 } }}>
        <Typography variant="h4" fontWeight="bold" color="#333" sx={{ fontSize: { xs: '1.5rem', sm: '2.125rem' } }}>Waste Ledger</Typography>
        <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap', width: { xs: '100%', sm: 'auto' } }}>
          <FormControl size="small" sx={{ minWidth: { xs: 0, sm: 120 }, flex: { xs: '1 1 120px', sm: 'none' } }}>
            <InputLabel>Month</InputLabel>
            <Select value={selectedMonth} label="Month" onChange={(e) => setSelectedMonth(e.target.value as string)}>
              {months.map(m => <MenuItem key={m.value} value={m.value}>{m.label}</MenuItem>)}
            </Select>
          </FormControl>
          <FormControl size="small" sx={{ minWidth: { xs: 0, sm: 100 }, flex: { xs: '1 1 100px', sm: 'none' } }}>
            <InputLabel>Year</InputLabel>
            <Select value={selectedYear} label="Year" onChange={(e) => setSelectedYear(e.target.value as string)}>
              {years.map(y => <MenuItem key={y} value={y}>{y}</MenuItem>)}
            </Select>
          </FormControl>
        </Box>
      </Box>

      {isCompact ? (
        <Stack spacing={1.5}>
          {isLoading ? (
            <Paper elevation={0} sx={{ p: 3, textAlign: 'center', border: '1px solid #E0E0E0', borderRadius: 2 }}>
              <Typography color="text.secondary">Loading...</Typography>
            </Paper>
          ) : !wasteMaterials || wasteMaterials.length === 0 ? (
            <Paper elevation={0} sx={{ p: 3, textAlign: 'center', border: '1px solid #E0E0E0', borderRadius: 2 }}>
              <Typography color="text.secondary">No waste materials recorded for this month.</Typography>
            </Paper>
          ) : (
            wasteMaterials.map((wm: any) => (
              <Card key={wm.id} elevation={0} sx={{ p: 2, border: '1px solid #E2E8F0', borderRadius: 2.5 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 1, mb: 1 }}>
                  <Box sx={{ minWidth: 0 }}>
                    <Typography fontWeight="bold" color="primary" sx={{ wordBreak: 'break-word' }}>
                      {wm.project?.name || 'Direct Deduction'}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {new Date(wm.addedAt).toLocaleDateString()}
                    </Typography>
                  </Box>
                  <Chip
                    label={`${wm.wasteQuantity} Sq.Ft`}
                    color="error"
                    variant="outlined"
                    size="small"
                    sx={{ fontWeight: 'bold', bgcolor: '#ffebee', flexShrink: 0 }}
                  />
                </Box>
                <Box sx={{ mb: 1.25 }}>
                  <Typography variant="body2" fontWeight={600}>{wm.inventory?.itemName || 'Unknown'}</Typography>
                  {wm.inventory?.supplier && (
                    <Typography variant="caption" color="text.secondary">{wm.inventory.supplier}</Typography>
                  )}
                </Box>
                <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 1, pt: 1, borderTop: '1px solid #F1F5F9' }}>
                  <Box>
                    <Typography variant="caption" color="text.secondary" display="block">Original Reserved</Typography>
                    <Typography variant="body2" fontWeight={600}>{wm.quantity ? `${wm.quantity} Sq.Ft` : 'N/A'}</Typography>
                  </Box>
                  <Box>
                    <Typography variant="caption" color="text.secondary" display="block">Used (Pieces)</Typography>
                    <Typography variant="body2" fontWeight={600}>{wm.quantity ? `${wm.usedQuantity || 0} Sq.Ft` : 'N/A'}</Typography>
                  </Box>
                </Box>
              </Card>
            ))
          )}
        </Stack>
      ) : (
        <TableContainer component={Paper} elevation={0} sx={{ border: '1px solid #E0E0E0', borderRadius: 2 }}>
          <Table sx={{ minWidth: 650 }}>
            <TableHead sx={{ bgcolor: '#F5F5F5' }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 'bold' }}>Date Generated</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Project Name</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Source Material</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Original Reserved</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Used (Pieces)</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Waste Leftover</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {isLoading ? (
                <TableRow><TableCell colSpan={6} align="center">Loading...</TableCell></TableRow>
              ) : wasteMaterials?.length === 0 ? (
                <TableRow><TableCell colSpan={6} align="center">No waste materials recorded for this month.</TableCell></TableRow>
              ) : (
                wasteMaterials?.map((wm: any) => (
                  <TableRow key={wm.id} hover>
                    <TableCell>{new Date(wm.addedAt).toLocaleDateString()}</TableCell>
                    <TableCell>
                      <Typography fontWeight="bold" color="primary">{wm.project?.name || 'Direct Deduction'}</Typography>
                    </TableCell>
                    <TableCell>
                      <Typography>{wm.inventory?.itemName || 'Unknown'}</Typography>
                      <Typography variant="caption" color="text.secondary">{wm.inventory?.supplier}</Typography>
                    </TableCell>
                    <TableCell>{wm.quantity ? `${wm.quantity} Sq.Ft` : 'N/A'}</TableCell>
                    <TableCell>{wm.quantity ? `${wm.usedQuantity || 0} Sq.Ft` : 'N/A'}</TableCell>
                    <TableCell>
                      <Chip 
                        label={`${wm.wasteQuantity} Sq.Ft`} 
                        color="error" 
                        variant="outlined" 
                        size="small" 
                        sx={{ fontWeight: 'bold', bgcolor: '#ffebee' }} 
                      />
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Box>
  );
};

export default WasteLedger;
