import React, { useState, useMemo, useCallback, useEffect, useDeferredValue } from 'react';
import { 
  Box, Typography, Paper, Grid, Button, Chip, TextField, 
  CircularProgress, Alert, Snackbar, Checkbox, 
  Autocomplete, Divider, Tooltip, IconButton,
  Collapse, LinearProgress, InputAdornment, Card, CardContent,
  FormControl, InputLabel, Select, MenuItem
} from '@mui/material';
import { useGetProjectsQuery, useGetSlabsQuery, useManualApprovePiecesMutation } from '../store/apiSlice';
import FlashOnRoundedIcon from '@mui/icons-material/FlashOnRounded';
import DoneAllIcon from '@mui/icons-material/DoneAll';
import FolderSpecialIcon from '@mui/icons-material/FolderSpecial';
import SearchIcon from '@mui/icons-material/Search';
import LayersIcon from '@mui/icons-material/Layers';
import PrecisionManufacturingIcon from '@mui/icons-material/PrecisionManufacturing';
import AutoFixHighIcon from '@mui/icons-material/AutoFixHigh';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import RadioButtonUncheckedRoundedIcon from '@mui/icons-material/RadioButtonUnchecked';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import CheckRoundedIcon from '@mui/icons-material/CheckRounded';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import { formatStageDisplayLabel, getPolishingLabelForSlabs } from '../utils/stageLabels';

const STAGES = [
  { name: 'Production', label: 'Production', icon: <PrecisionManufacturingIcon sx={{ fontSize: 24 }} />, color: '#059669', bg: '#ECFDF5' },
  { name: 'Bridge Cutting', label: 'Bridge Cutting', icon: <PrecisionManufacturingIcon sx={{ fontSize: 24 }} />, color: '#0284C7', bg: '#F0F9FF' },
  { name: 'Polishing - Honed', label: 'Polishing', icon: <AutoFixHighIcon sx={{ fontSize: 24 }} />, color: '#D97706', bg: '#FFFDF5' }
];

// Helper to check if a piece has completed a stage
const checkPieceStageDone = (piece: any, stageName: string): boolean => {
  if (!piece) return false;
  if (piece.status === 'pending' || piece.status === 'not_started') return false;

  const norm = stageName.replace(' Work', '').trim();

  // If piece has logs, strictly check for an explicit approved log for this stage
  if (piece?.logs && Array.isArray(piece.logs) && piece.logs.length > 0) {
    return piece.logs.some((l: any) => {
      const lStage = (l.stage || '').replace(' Work', '').trim();
      return (lStage === norm || lStage.startsWith(norm) || (norm.startsWith('Polishing') && lStage.startsWith('Polishing'))) && 
             (l.status === 'completed' || l.status === 'approved');
    });
  }

  // Fallback only if piece has no logs array at all
  if (piece?.status === 'completed' || piece?.status === 'approved') {
    const pStage = (piece?.stage || '').replace(' Work', '').trim();
    if (pStage === norm || pStage.startsWith(norm) || (norm.startsWith('Polishing') && pStage.startsWith('Polishing'))) return true;
  }
  return false;
};

// Canonical stage order sorting
const STAGE_ORDER_MAP: { [key: string]: number } = {
  'Production': 1,
  'Bridge Cutting': 2,
  'Polishing - Honed': 3,
  'Polishing - Mirror': 3,
  'Polishing': 3,
  'Packing': 4,
  'Dispatch': 5
};

// Helper to get allowed stages for a slab (only stone manufacturing stages: Production, Bridge Cutting, Polishing)
const getSlabAllowedStages = (slab: any): string[] => {
  let list: string[] = [];
  if (slab?.requiredStages && Array.isArray(slab.requiredStages) && slab.requiredStages.length > 0) {
    slab.requiredStages.forEach((s: string) => {
      if (s === 'Polishing' || s === 'Packing' || s === 'Dispatch') return;
      if (s.startsWith('Polishing')) {
        if (!list.includes('Polishing - Honed')) list.push('Polishing - Honed');
      } else {
        if (!list.includes(s)) list.push(s);
      }
    });
  }
  if (list.length === 0) {
    list = ['Production'];
  }
  return list.sort((a, b) => (STAGE_ORDER_MAP[a] || 99) - (STAGE_ORDER_MAP[b] || 99));
};

interface SlabApprovalCardProps {
  slab: any;
  slabPieces: any[];
  selectedStageFilter: string;
  selectedStageLabel: string;
  isCollapsed: boolean;
  pieceSerialMap: Map<string, number>;
  isStageDoneFast: (pieceId: string, stageName: string) => boolean;
  selectedKeySig: string;
  toggleCollapseSlab: (slabId: string) => void;
  toggleSlabForCurrentStage: (slab: any) => void;
  toggleKey: (pieceId: string, stage: string) => void;
}

const SlabApprovalCard: React.FC<SlabApprovalCardProps> = React.memo(({
  slab,
  slabPieces,
  selectedStageFilter,
  selectedStageLabel,
  isCollapsed,
  pieceSerialMap,
  isStageDoneFast,
  selectedKeySig,
  toggleCollapseSlab,
  toggleSlabForCurrentStage,
  toggleKey
}) => {
  const totalPiecesCount = slab.pieces?.length || 0;
  const selectedIdsInSlab = useMemo(
    () => new Set(selectedKeySig ? selectedKeySig.split('|') : []),
    [selectedKeySig]
  );

  const pendingInSlabForCurrentStage = useMemo(
    () => (slab.pieces || []).filter((p: any) => !isStageDoneFast(p.id, selectedStageFilter)),
    [slab.pieces, isStageDoneFast, selectedStageFilter]
  );

  const isAllSlabStageSelected =
    pendingInSlabForCurrentStage.length > 0 &&
    pendingInSlabForCurrentStage.every((p: any) => selectedIdsInSlab.has(p.id));

  return (
    <Paper
      elevation={0}
      sx={{
        borderRadius: 4,
        border: '1.5px solid #E2E8F0',
        overflow: 'hidden',
        bgcolor: '#FFFFFF',
        boxShadow: '0 4px 16px rgba(0,0,0,0.03)'
      }}
    >
      {/* SLAB HEADER */}
      <Box
        sx={{
          p: { xs: 2, sm: 2.5 },
          bgcolor: isCollapsed ? '#FFFFFF' : '#F8FAFC',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 1.5,
          borderBottom: isCollapsed ? 'none' : '1.5px solid #E2E8F0'
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.25, flex: '1 1 200px', minWidth: 0 }}>
          <IconButton
            onClick={() => toggleCollapseSlab(slab.id)}
            sx={{ color: '#64748B', p: 0.5, flexShrink: 0 }}
          >
            {isCollapsed ? <KeyboardArrowDownIcon sx={{ fontSize: 28 }} /> : <KeyboardArrowUpIcon sx={{ fontSize: 28 }} />}
          </IconButton>

          <LayersIcon sx={{ color: '#0284C7', fontSize: 26, mt: 0.25, flexShrink: 0 }} />

          <Box sx={{ minWidth: 0, flex: 1 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
              <Typography variant="h6" sx={{ fontWeight: 900, color: '#0F172A', fontSize: { xs: '1.05rem', sm: '1.25rem' }, wordBreak: 'break-word' }}>
                {slab.name || 'Unnamed Slab'}
              </Typography>
              <Chip
                label={`${totalPiecesCount} Pieces`}
                size="small"
                sx={{ fontWeight: 800, fontSize: '0.8rem', height: 26, bgcolor: '#EFF6FF', color: '#1D4ED8' }}
              />
              {pendingInSlabForCurrentStage.length === 0 ? (
                <Chip
                  label={`✓ ${selectedStageLabel} Done`}
                  size="small"
                  sx={{ fontWeight: 800, fontSize: '0.78rem', height: 26, bgcolor: '#ECFDF5', color: '#059669', border: '1px solid #A7F3D0' }}
                />
              ) : (
                <Chip
                  label={`${pendingInSlabForCurrentStage.length} Pending ${selectedStageLabel}`}
                  size="small"
                  sx={{ fontWeight: 800, fontSize: '0.78rem', height: 26, bgcolor: '#FEF3C7', color: '#B45309' }}
                />
              )}
            </Box>
            {slab.size && (
              <Typography variant="body2" sx={{ color: '#64748B', fontWeight: 600, mt: 0.3, wordBreak: 'break-word' }}>
                Specification: {slab.size}
              </Typography>
            )}
          </Box>
        </Box>

        {/* Slab Action: Select All Pending Pieces in this Slab */}
        {pendingInSlabForCurrentStage.length > 0 && (
          <Button
            variant={isAllSlabStageSelected ? 'contained' : 'outlined'}
            size="small"
            onClick={() => toggleSlabForCurrentStage(slab)}
            sx={{
              width: { xs: '100%', sm: 'auto' },
              borderRadius: 2.5,
              textTransform: 'none',
              fontWeight: 800,
              fontSize: '0.85rem',
              px: 2,
              py: 0.7,
              bgcolor: isAllSlabStageSelected ? '#059669' : '#FFFFFF',
              color: isAllSlabStageSelected ? '#FFFFFF' : '#059669',
              borderColor: '#059669',
              '&:hover': {
                bgcolor: isAllSlabStageSelected ? '#047857' : '#ECFDF5'
              }
            }}
          >
            {isAllSlabStageSelected ? `Deselect All in Slab` : `+ Select All ${pendingInSlabForCurrentStage.length} in Slab`}
          </Button>
        )}
      </Box>

      {/* PIECES MCQ OPTIONS GRID */}
      <Collapse in={!isCollapsed} timeout="auto" unmountOnExit>
        {slabPieces.length === 0 ? (
          <Box sx={{ p: 4, textAlign: 'center' }}>
            <Typography variant="body1" sx={{ color: '#94A3B8', fontWeight: 700 }}>
              No pieces matching search query.
            </Typography>
          </Box>
        ) : (
          <Box sx={{ p: { xs: 2, sm: 2.5 } }}>
            <Grid container spacing={2}>
              {slabPieces.map((piece: any, pIdx: number) => {
                const isDone = isStageDoneFast(piece.id, selectedStageFilter);
                const isSelected = selectedIdsInSlab.has(piece.id);
                const globalSerial = pieceSerialMap.get(piece.id) || (piece.pieceNumber || pIdx + 1);

                return (
                  <Grid size={{ xs: 12, lg: 6 }} key={piece.id || pIdx}>
                    <Card
                      onClick={() => {
                        if (!isDone) toggleKey(piece.id, selectedStageFilter);
                      }}
                      sx={{
                        cursor: isDone ? 'default' : 'pointer',
                        borderRadius: 3.5,
                        border: '2px solid',
                        borderColor: isDone ? '#E2E8F0' : isSelected ? '#059669' : '#CBD5E1',
                        bgcolor: isDone ? '#F8FAFC' : isSelected ? '#F0FDF4' : '#FFFFFF',
                        boxShadow: isSelected ? '0 6px 18px rgba(5, 150, 105, 0.18)' : '0 2px 6px rgba(0,0,0,0.02)',
                        transition: 'border-color 0.15s ease, background-color 0.15s ease',
                        opacity: isDone ? 0.75 : 1,
                        '&:hover': {
                          borderColor: isDone ? '#E2E8F0' : '#059669',
                          boxShadow: isDone ? 'none' : '0 4px 12px rgba(5, 150, 105, 0.15)'
                        }
                      }}
                    >
                      <CardContent sx={{ p: { xs: 1.75, sm: 2.5 }, pb: { xs: '14px !important', sm: '20px !important' } }}>
                        <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1.25 }}>
                          <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5, flex: '1 1 200px', minWidth: 0 }}>
                            <Box sx={{ mt: 0.25, flexShrink: 0 }}>
                              {isDone ? (
                                <CheckCircleRoundedIcon sx={{ fontSize: 28, color: '#059669' }} />
                              ) : isSelected ? (
                                <Box
                                  sx={{
                                    width: 28,
                                    height: 28,
                                    borderRadius: '50%',
                                    bgcolor: '#059669',
                                    color: '#FFF',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    boxShadow: '0 2px 6px rgba(5, 150, 105, 0.4)'
                                  }}
                                >
                                  <CheckRoundedIcon sx={{ fontSize: 20 }} />
                                </Box>
                              ) : (
                                <RadioButtonUncheckedRoundedIcon sx={{ fontSize: 28, color: '#94A3B8' }} />
                              )}
                            </Box>

                            <Box sx={{ minWidth: 0, flex: 1 }}>
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, flexWrap: 'wrap' }}>
                                <Chip
                                  label={`#${globalSerial}`}
                                  size="small"
                                  sx={{ fontWeight: 900, fontSize: '0.8rem', bgcolor: '#F1F5F9', color: '#0F172A', border: '1px solid #CBD5E1', height: 24 }}
                                />
                                {totalPiecesCount > 1 && (
                                  <Chip
                                    label={`Pc ${piece.pieceNumber || (pIdx + 1)}`}
                                    size="small"
                                    sx={{ fontWeight: 700, fontSize: '0.72rem', bgcolor: '#EFF6FF', color: '#1D4ED8', height: 22 }}
                                  />
                                )}
                                <Typography variant="h6" sx={{ fontWeight: 900, color: '#0F172A', fontSize: { xs: '0.98rem', sm: '1.1rem' }, lineHeight: 1.2, wordBreak: 'break-word' }}>
                                  {piece.productName || `Piece #${piece.pieceNumber || (pIdx + 1)}`}
                                </Typography>
                              </Box>

                              {piece.size && (
                                <Typography variant="body2" sx={{ color: '#475569', fontWeight: 700, mt: 0.5, fontSize: { xs: '0.84rem', sm: '0.92rem' }, wordBreak: 'break-word' }}>
                                  Dimensions: <span style={{ color: '#0F172A' }}>{piece.size}</span>
                                </Typography>
                              )}
                            </Box>
                          </Box>

                          <Box sx={{ textAlign: 'right', flexShrink: 0 }}>
                            {isDone ? (
                              <Chip
                                label={`✓ ${selectedStageFilter} Done`}
                                size="small"
                                sx={{ fontWeight: 800, fontSize: '0.78rem', bgcolor: '#ECFDF5', color: '#059669', border: '1px solid #A7F3D0', height: 26 }}
                              />
                            ) : isSelected ? (
                              <Chip
                                label={`✓ Selected for ${selectedStageFilter}`}
                                size="small"
                                sx={{ fontWeight: 900, fontSize: '0.8rem', bgcolor: '#059669', color: '#FFFFFF', height: 26 }}
                              />
                            ) : (
                              <Chip
                                label={`Tap to Approve`}
                                size="small"
                                sx={{ fontWeight: 800, fontSize: '0.78rem', bgcolor: '#F8FAFC', color: '#64748B', border: '1px dashed #CBD5E1', height: 26 }}
                              />
                            )}
                          </Box>
                        </Box>
                      </CardContent>
                    </Card>
                  </Grid>
                );
              })}
            </Grid>
          </Box>
        )}
      </Collapse>
    </Paper>
  );
});

interface ManualApprovalProps {
  initialProjectId?: string;
  initialCategory?: string;
  isDialog?: boolean;
  onClose?: () => void;
}

const ManualApproval: React.FC<ManualApprovalProps> = ({ initialProjectId, initialCategory, isDialog, onClose }) => {
  const { data: projects } = useGetProjectsQuery();
  const [selectedProjectId, setSelectedProjectId] = useState<string>(initialProjectId || '');
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory || 'All');
  const [remarks, setRemarks] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [viewFrom, setViewFrom] = useState<string>('');
  const [viewTo, setViewTo] = useState<string>('');
  const [selectFrom, setSelectFrom] = useState<string>('');
  const [selectTo, setSelectTo] = useState<string>('');
  const [visibleSlabsLimit, setVisibleSlabsLimit] = useState<number>(25);
  const [selectedStageFilter, setSelectedStageFilter] = useState<string>(initialCategory && initialCategory !== 'All' ? 'Production' : '');
  const [toast, setToast] = useState({ open: false, message: '', severity: 'success' as 'success' | 'error' });
  const [collapsedSlabIds, setCollapsedSlabIds] = useState<Set<string>>(new Set());

  const deferredSearchQuery = useDeferredValue(searchQuery);
  const deferredViewFrom = useDeferredValue(viewFrom);
  const deferredViewTo = useDeferredValue(viewTo);

  useEffect(() => {
    if (initialProjectId) {
      setSelectedProjectId(initialProjectId);
      setSelectedCategory(initialCategory || 'All');
      if (initialCategory && initialCategory !== 'All') {
        setSelectedStageFilter(prev => prev || 'Production');
      }
    }
  }, [initialProjectId, initialCategory]);

  useEffect(() => {
    setVisibleSlabsLimit(25);
  }, [selectedProjectId, selectedCategory, selectedStageFilter, deferredSearchQuery, deferredViewFrom, deferredViewTo]);

  // Key format: "${pieceId}__${stageName}"
  const [selectedKeys, setSelectedKeys] = useState<Set<string>>(new Set());

  const { data: rawProjectSlabs, isLoading: isSlabsLoading, refetch: refetchSlabs } = useGetSlabsQuery(selectedProjectId, { 
    skip: !selectedProjectId
  });

  // Changes 1 & 2: Ensure single slabs with 0 pieces always expose 1 inside piece for Manual Approval
  const projectSlabs = useMemo(() => {
    if (!rawProjectSlabs) return undefined;
    return rawProjectSlabs.map((s: any) => {
      if (Array.isArray(s.pieces) && s.pieces.length > 0) return s;
      const isDone = s.status === 'completed' || s.status === 'approved';
      return {
        ...s,
        pieces: [{
          id: `__SLAB__${s.id}`,
          pieceNumber: 1,
          productName: `${s.name || 'Slab'}.1`,
          size: s.size || '',
          stage: 'Production',
          status: isDone ? 'completed' : 'pending',
          logs: isDone ? [{ stage: 'Production', status: 'approved' }] : []
        }]
      };
    });
  }, [rawProjectSlabs]);

  const [manualApprovePieces, { isLoading: isApproving }] = useManualApprovePiecesMutation();

  const selectedProject = useMemo(() => {
    return projects?.find((p: any) => p.id === selectedProjectId) || null;
  }, [projects, selectedProjectId]);

  // Clean category extraction without false startsWith matches like "flower green 1" matching "flower green 10"
  const getSlabCategory = useCallback((slab: any): string => {
    const prods = selectedProject?.products || [];
    const slabName = String(slab?.name || '').trim();
    const matched = prods.find((p: any) => {
      const cat = String(p?.category || '').trim();
      const prodName = String(p?.productName || p?.name || '').trim();
      // Ignore auto-mirrored per-slab category strings (where category === productName, e.g. "flower green 1")
      if (!cat || (prodName && cat.toLowerCase() === prodName.toLowerCase())) return false;
      return slabName.toLowerCase() === cat.toLowerCase() || slabName.toLowerCase().startsWith(cat.toLowerCase() + ' ');
    });
    const stripped = slabName.replace(/\s+\d+(\s*\(\d+\))?$/, '').trim();
    return (matched?.category ? String(matched.category).trim() : stripped) || 'General';
  }, [selectedProject]);

  // Extract unique categories with piece counts & pending counts
  const categoryOptions = useMemo(() => {
    if (!projectSlabs || projectSlabs.length === 0) return [];
    const countsMap = new Map<string, { displayName: string; slabs: number; pieces: number }>();
    for (const slab of projectSlabs) {
      const rawCat = getSlabCategory(slab);
      const normKey = rawCat.toLowerCase();
      const curr = countsMap.get(normKey) || { displayName: rawCat, slabs: 0, pieces: 0 };
      curr.slabs += 1;
      curr.pieces += (slab.pieces?.length || 0);
      countsMap.set(normKey, curr);
    }
    return Array.from(countsMap.values()).map((entry) => ({
      name: entry.displayName,
      slabs: entry.slabs,
      pieces: entry.pieces
    }));
  }, [projectSlabs, getSlabCategory]);

  // Scope slabs cleanly by selectedCategory (case-insensitive match, All -> entire project)
  const scopedProjectSlabs = useMemo(() => {
    if (!projectSlabs) return undefined;
    if (!selectedCategory || selectedCategory === 'All') return projectSlabs;
    const targetLower = selectedCategory.toLowerCase();
    return projectSlabs.filter((slab: any) => getSlabCategory(slab).toLowerCase() === targetLower);
  }, [projectSlabs, selectedCategory, getSlabCategory]);

  const finishDisplayLabel = useMemo(() => getPolishingLabelForSlabs(scopedProjectSlabs), [scopedProjectSlabs]);
  const stagesForCards = useMemo(
    () => STAGES.map((s) => (s.name === 'Polishing - Honed' ? { ...s, label: finishDisplayLabel } : s)),
    [finishDisplayLabel]
  );
  const getStageUiLabel = useCallback(
    (stageKey: string) => (stageKey === 'Polishing - Honed' ? finishDisplayLabel : formatStageDisplayLabel(stageKey)),
    [finishDisplayLabel]
  );
  const selectedStageLabel = getStageUiLabel(selectedStageFilter);

  // Precompute Stage Done Map for O(1) Instant Lookups
  const stageDoneMap = useMemo(() => {
    const map = new Map<string, boolean>();
    if (!projectSlabs) return map;
    for (const slab of projectSlabs) {
      if (!slab.pieces) continue;
      for (const piece of slab.pieces) {
        for (const stg of STAGES) {
          const key = piece.id + '__' + stg.name;
          map.set(key, checkPieceStageDone(piece, stg.name));
        }
      }
    }
    return map;
  }, [projectSlabs]);

  const isStageDoneFast = useCallback((pieceId: string, stageName: string): boolean => {
    return stageDoneMap.get(pieceId + '__' + stageName) || false;
  }, [stageDoneMap]);

  // Precompute all pending keys per stage and across project + active category scope
  const {
    allPendingProjectKeys,
    scopedPendingProjectKeys,
    stagePendingMap,
    scopedStagePendingMap,
    slabPendingMap,
    totalPiecesInProject,
    totalPiecesInScope,
    totalDoneStagesCount,
    totalRequiredStagesCount
  } = useMemo(() => {
    const allKeys: string[] = [];
    const scopedKeys: string[] = [];
    const stageMap = new Map<string, string[]>();
    const scopedStageMap = new Map<string, string[]>();
    const slabMap = new Map<string, string[]>();
    let totalPieces = 0;
    let scopePieces = 0;
    let totalDone = 0;
    let totalReq = 0;

    if (projectSlabs) {
      const targetLower = selectedCategory && selectedCategory !== 'All' ? selectedCategory.toLowerCase() : '';
      for (const slab of projectSlabs) {
        const inScope = !targetLower || getSlabCategory(slab).toLowerCase() === targetLower;
        const allowed = getSlabAllowedStages(slab);
        const slabKeys: string[] = [];
        if (slab.pieces) {
          totalPieces += slab.pieces.length;
          if (inScope) scopePieces += slab.pieces.length;
          for (const piece of slab.pieces) {
            for (const stg of allowed) {
              totalReq++;
              const key = piece.id + '__' + stg;
              if (isStageDoneFast(piece.id, stg)) {
                totalDone++;
              } else {
                allKeys.push(key);
                slabKeys.push(key);
                if (!stageMap.has(stg)) stageMap.set(stg, []);
                stageMap.get(stg)!.push(key);
                if (inScope) {
                  scopedKeys.push(key);
                  if (!scopedStageMap.has(stg)) scopedStageMap.set(stg, []);
                  scopedStageMap.get(stg)!.push(key);
                }
              }
            }
          }
        }
        slabMap.set(slab.id, slabKeys);
      }
    }

    return {
      allPendingProjectKeys: allKeys,
      scopedPendingProjectKeys: scopedKeys,
      stagePendingMap: stageMap,
      scopedStagePendingMap: scopedStageMap,
      slabPendingMap: slabMap,
      totalPiecesInProject: totalPieces,
      totalPiecesInScope: scopePieces,
      totalDoneStagesCount: totalDone,
      totalRequiredStagesCount: totalReq
    };
  }, [projectSlabs, isStageDoneFast, selectedCategory, getSlabCategory]);

  // Project Overall Percentage
  const projectProgressPct = useMemo(() => {
    if (totalRequiredStagesCount === 0) return 0;
    return Math.round((totalDoneStagesCount / totalRequiredStagesCount) * 100);
  }, [totalDoneStagesCount, totalRequiredStagesCount]);

  const handleSelectCategory = useCallback((catName: string) => {
    setSelectedCategory(catName);
    setViewFrom('');
    setViewTo('');
    setSelectFrom('');
    setSelectTo('');
    // Immediately open product list on active stage (or Production by default) so range approval is ready in 1 click
    setSelectedStageFilter(prev => prev || 'Production');
  }, []);

  // Toggle collapse for a slab
  const toggleCollapseSlab = useCallback((slabId: string) => {
    setCollapsedSlabIds(prev => {
      const next = new Set(prev);
      if (next.has(slabId)) next.delete(slabId);
      else next.add(slabId);
      return next;
    });
  }, []);

  // Toggle a single piece + stage (with sequential check: Production must be completed before Bridge Cutting / Polishing)
  const toggleKey = useCallback((pieceId: string, stage: string) => {
    if (isStageDoneFast(pieceId, stage)) return;
    if (stage !== 'Production' && !isStageDoneFast(pieceId, 'Production')) {
      setToast({ open: true, message: 'Please complete Production first before approving ' + getStageUiLabel(stage), severity: 'error' });
      return;
    }
    const key = pieceId + '__' + stage;
    setSelectedKeys(prev => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }, [isStageDoneFast, getStageUiLabel]);

  // Toggle piece for current active filter stage (or next pending stage)
  const togglePieceActiveStage = useCallback((piece: any, slab: any) => {
    const allowed = getSlabAllowedStages(slab);

    let targetStage = selectedStageFilter;
    if (selectedStageFilter === 'all') {
      // Find the first pending stage
      targetStage = allowed.find(stg => !isStageDoneFast(piece.id, stg)) || '';
    }

    if (!targetStage || isStageDoneFast(piece.id, targetStage)) return;

    toggleKey(piece.id, targetStage);
  }, [selectedStageFilter, isStageDoneFast, toggleKey]);

  // Toggle all pending in a slab for the current stage filter
  const toggleSlabForCurrentStage = useCallback((slab: any) => {
    const pieces = slab.pieces || [];
    const allowed = getSlabAllowedStages(slab);

    let targetKeys: string[] = [];
    if (selectedStageFilter === 'all') {
      // All pending in this slab
      targetKeys = slabPendingMap.get(slab.id) || [];
    } else {
      targetKeys = pieces
        .filter((p: any) => allowed.includes(selectedStageFilter) && !isStageDoneFast(p.id, selectedStageFilter) && (selectedStageFilter === 'Production' || isStageDoneFast(p.id, 'Production')))
        .map((p: any) => p.id + '__' + selectedStageFilter);
    }

    if (targetKeys.length === 0) {
      if (selectedStageFilter !== 'Production') {
        setToast({ open: true, message: `Please complete Production first before approving ${selectedStageLabel}`, severity: 'error' });
      }
      return;
    }

    const isAllSelected = targetKeys.every(k => selectedKeys.has(k));
    setSelectedKeys(prev => {
      const next = new Set(prev);
      if (isAllSelected) {
        targetKeys.forEach(k => next.delete(k));
      } else {
        targetKeys.forEach(k => next.add(k));
      }
      return next;
    });
  }, [selectedStageFilter, slabPendingMap, isStageDoneFast, selectedKeys]);

  // Precompute sequential serial numbers (#1 .. #totalPiecesInScope) across active category scope
  const { orderedPieces, pieceSerialMap, pieceSlabIdMap } = useMemo(() => {
    const list: { piece: any; slab: any; serial: number; allowedStages: string[] }[] = [];
    const serialMap = new Map<string, number>();
    const slabIdMap = new Map<string, string>();
    let counter = 1;
    if (scopedProjectSlabs) {
      for (const slab of scopedProjectSlabs) {
        const allowedStages = getSlabAllowedStages(slab);
        for (const piece of (slab.pieces || [])) {
          const serial = counter++;
          serialMap.set(piece.id, serial);
          slabIdMap.set(piece.id, slab.id);
          list.push({ piece, slab, serial, allowedStages });
        }
      }
    }
    return { orderedPieces: list, pieceSerialMap: serialMap, pieceSlabIdMap: slabIdMap };
  }, [scopedProjectSlabs]);

  // Group selected keys per slab so tapping/selecting only re-renders affected SlabApprovalCards
  const selectedKeySigBySlab = useMemo(() => {
    const map = new Map<string, string[]>();
    if (!selectedStageFilter) return new Map<string, string>();
    const suffix = '__' + selectedStageFilter;
    selectedKeys.forEach((k) => {
      if (!k.endsWith(suffix)) return;
      const pId = k.slice(0, k.length - suffix.length);
      const sId = pieceSlabIdMap.get(pId);
      if (!sId) return;
      let arr = map.get(sId);
      if (!arr) {
        arr = [];
        map.set(sId, arr);
      }
      arr.push(pId);
    });
    const sigMap = new Map<string, string>();
    map.forEach((arr, sId) => {
      sigMap.set(sId, arr.join('|'));
    });
    return sigMap;
  }, [selectedKeys, selectedStageFilter, pieceSlabIdMap]);

  // Memoized filtered slab list using deferred filter values so typing never stalls the UI
  const { filteredSlabEntries, hasViewFilter, minViewSerial, maxViewSerial } = useMemo(() => {
    if (!scopedProjectSlabs) {
      return { filteredSlabEntries: [], hasViewFilter: false, minViewSerial: 1, maxViewSerial: Number.MAX_SAFE_INTEGER };
    }
    const parsedViewFrom = parseInt(deferredViewFrom, 10);
    const parsedViewTo = parseInt(deferredViewTo, 10);
    const viewActive = !isNaN(parsedViewFrom) || !isNaN(parsedViewTo);
    const minS = !isNaN(parsedViewFrom) && !isNaN(parsedViewTo)
      ? Math.min(parsedViewFrom, parsedViewTo)
      : (!isNaN(parsedViewFrom) ? parsedViewFrom : 1);
    const maxS = !isNaN(parsedViewFrom) && !isNaN(parsedViewTo)
      ? Math.max(parsedViewFrom, parsedViewTo)
      : (!isNaN(parsedViewTo) ? parsedViewTo : Number.MAX_SAFE_INTEGER);
    const searchActive = Boolean(deferredSearchQuery.trim());
    const normalizedQuery = deferredSearchQuery.toLowerCase();

    const entries = scopedProjectSlabs
      .map((slab: any) => {
        const slabPieces = (!viewActive && !searchActive)
          ? (slab.pieces || [])
          : (slab.pieces || []).filter((p: any) => {
              const globalSerial = pieceSerialMap.get(p.id) || 0;
              if (viewActive && (globalSerial < minS || globalSerial > maxS)) {
                return false;
              }
              if (!searchActive) return true;
              return (
                (p.productName && p.productName.toLowerCase().includes(normalizedQuery)) ||
                (p.pieceNumber && String(p.pieceNumber).includes(normalizedQuery)) ||
                (globalSerial && String(globalSerial).includes(normalizedQuery)) ||
                (slab.name && slab.name.toLowerCase().includes(normalizedQuery))
              );
            });
        return { slab, slabPieces };
      })
      .filter(({ slabPieces }) => !(viewActive || searchActive) || slabPieces.length > 0);

    return { filteredSlabEntries: entries, hasViewFilter: viewActive, minViewSerial: minS, maxViewSerial: maxS };
  }, [scopedProjectSlabs, pieceSerialMap, deferredViewFrom, deferredViewTo, deferredSearchQuery]);

  // Select all eligible pending pieces within a serial range (From .. To) for the active stage
  const applySelectRange = useCallback((mode: 'select' | 'deselect') => {
    if (!selectedStageFilter) return;
    const rawFrom = parseInt(selectFrom, 10);
    const rawTo = parseInt(selectTo, 10);
    if (isNaN(rawFrom) && isNaN(rawTo)) {
      setToast({ open: true, message: 'Enter From and To numbers (e.g. 250 to 500)', severity: 'error' });
      return;
    }
    const maxSerial = orderedPieces.length;
    const boundedFrom = isNaN(rawFrom) ? 1 : Math.max(1, Math.min(maxSerial, rawFrom));
    const boundedTo = isNaN(rawTo) ? maxSerial : Math.max(1, Math.min(maxSerial, rawTo));
    const start = Math.min(boundedFrom, boundedTo);
    const end = Math.max(boundedFrom, boundedTo);

    const eligibleKeys: string[] = [];
    let skippedDone = 0;
    let skippedPrereq = 0;
    let skippedStageNotRequired = 0;

    for (const item of orderedPieces) {
      if (item.serial < start || item.serial > end) continue;
      const targetStage = selectedStageFilter === 'all'
        ? (item.allowedStages.find(stg => !isStageDoneFast(item.piece.id, stg)) || '')
        : selectedStageFilter;

      if (!targetStage || !item.allowedStages.includes(targetStage)) {
        skippedStageNotRequired++;
        continue;
      }
      if (isStageDoneFast(item.piece.id, targetStage)) {
        skippedDone++;
        continue;
      }
      if (targetStage !== 'Production' && !isStageDoneFast(item.piece.id, 'Production')) {
        skippedPrereq++;
        continue;
      }
      eligibleKeys.push(item.piece.id + '__' + targetStage);
    }

    if (eligibleKeys.length === 0) {
      if (skippedPrereq > 0) {
        setToast({ open: true, message: `Range #${start}–#${end}: complete Production first before approving ${selectedStageLabel}!`, severity: 'error' });
      } else if (skippedDone > 0) {
        setToast({ open: true, message: `Range #${start}–#${end}: all ${skippedDone} piece(s) are already completed for ${selectedStageLabel}.`, severity: 'success' });
      } else if (skippedStageNotRequired > 0) {
        setToast({ open: true, message: `Range #${start}–#${end} does not require ${selectedStageLabel}.`, severity: 'error' });
      } else {
        setToast({ open: true, message: `No matching pieces found in range #${start}–#${end}.`, severity: 'error' });
      }
      return;
    }

    setSelectedKeys(prev => {
      const next = new Set(prev);
      if (mode === 'select') {
        eligibleKeys.forEach(k => next.add(k));
      } else {
        eligibleKeys.forEach(k => next.delete(k));
      }
      return next;
    });

    const skippedParts: string[] = [];
    if (skippedDone > 0) skippedParts.push(`${skippedDone} already done`);
    if (skippedPrereq > 0) skippedParts.push(`${skippedPrereq} need Production first`);
    const note = skippedParts.length > 0 ? ` (${skippedParts.join(', ')} skipped)` : '';

    setToast({
      open: true,
      message: mode === 'select'
        ? `Selected ${eligibleKeys.length} pending piece(s) from #${start} to #${end}${note}`
        : `Deselected ${eligibleKeys.length} piece(s) from #${start} to #${end}`,
      severity: 'success'
    });
  }, [selectedStageFilter, selectFrom, selectTo, orderedPieces, isStageDoneFast]);

  // Select all pending pieces in current active stage across the active category (or whole project if All)
  const toggleSelectAllCurrentStage = useCallback(() => {
    let targetKeys: string[] = [];
    if (selectedStageFilter === 'all') {
      targetKeys = scopedPendingProjectKeys;
    } else {
      targetKeys = (scopedStagePendingMap.get(selectedStageFilter) || []).filter(k => {
        const pId = k.split('__')[0];
        return selectedStageFilter === 'Production' || isStageDoneFast(pId, 'Production');
      });
    }

    if (targetKeys.length === 0) {
      if (selectedStageFilter !== 'Production' && (scopedStagePendingMap.get(selectedStageFilter) || []).length > 0) {
        setToast({ open: true, message: `Please complete Production first before approving ${selectedStageLabel}!`, severity: 'error' });
      } else {
        setToast({ open: true, message: `No pending pieces for ${selectedStageLabel}!`, severity: 'success' });
      }
      return;
    }

    const isAllSelected = targetKeys.every(k => selectedKeys.has(k));
    setSelectedKeys(prev => {
      const next = new Set(prev);
      if (isAllSelected) {
        targetKeys.forEach(k => next.delete(k));
      } else {
        targetKeys.forEach(k => next.add(k));
      }
      return next;
    });
  }, [selectedStageFilter, scopedPendingProjectKeys, scopedStagePendingMap, isStageDoneFast, selectedKeys]);

  // Count unique pieces selected
  const uniquePieceCount = useMemo(() => {
    const pieceIdSet = new Set<string>();
    selectedKeys.forEach(k => {
      pieceIdSet.add(k.split('__')[0]);
    });
    return pieceIdSet.size;
  }, [selectedKeys]);

  const handleBulkApprove = async () => {
    if (selectedKeys.size === 0) {
      setToast({ open: true, message: 'Please select at least one piece to approve', severity: 'error' });
      return;
    }

    const approvals = Array.from(selectedKeys).map(k => {
      const [pieceId, stage] = k.split('__');
      return { pieceId, stage };
    });

    try {
      await manualApprovePieces({
        projectId: selectedProjectId,
        approvals,
        remarks: remarks.trim() || 'Direct Manual Approval'
      }).unwrap();

      setToast({ open: true, message: `Successfully approved ${approvals.length} item(s)!`, severity: 'success' });
      setSelectedKeys(new Set());
      setRemarks('');
      refetchSlabs();
      if (isDialog && onClose) {
        setTimeout(() => {
          onClose();
        }, 800);
      }
    } catch (err: any) {
      console.error(err);
      setToast({ open: true, message: err?.data?.message || 'Error executing manual approval', severity: 'error' });
    }
  };

  // Keys pending for current stage + active category scope
  const currentStagePendingCount = useMemo(() => {
    if (selectedStageFilter === 'all') return scopedPendingProjectKeys.length;
    return (scopedStagePendingMap.get(selectedStageFilter) || []).length;
  }, [selectedStageFilter, scopedPendingProjectKeys, scopedStagePendingMap]);

  const isCurrentStageAllSelected = useMemo(() => {
    const targetKeys = selectedStageFilter === 'all' 
      ? scopedPendingProjectKeys 
      : (scopedStagePendingMap.get(selectedStageFilter) || []);
    return targetKeys.length > 0 && targetKeys.every(k => selectedKeys.has(k));
  }, [selectedStageFilter, scopedPendingProjectKeys, scopedStagePendingMap, selectedKeys]);

  return (
    <Box sx={{ p: { xs: 1.5, sm: 2.5, md: 3 }, maxWidth: 1400, mx: 'auto', pb: { xs: 4, sm: 10 }, width: '100%' }}>
      {/* Toast Notification */}
      <Snackbar 
        open={toast.open} 
        autoHideDuration={4000} 
        onClose={() => setToast(prev => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Alert severity={toast.severity} onClose={() => setToast(prev => ({ ...prev, open: false }))} sx={{ width: '100%', fontWeight: 700, fontSize: '0.95rem' }}>
          {toast.message}
        </Alert>
      </Snackbar>

      {/* 1. CLEAN TOP HEADER */}
      <Paper 
        elevation={0} 
        sx={{ 
          p: { xs: 2, sm: 3.5 }, 
          mb: 3, 
          borderRadius: { xs: 3, sm: 4 }, 
          border: '1.5px solid #E2E8F0', 
          bgcolor: '#FFFFFF',
          boxShadow: '0 4px 20px rgba(0,0,0,0.03)'
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1.5, mb: 2.5 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1.25, sm: 2 }, minWidth: 0, flex: 1 }}>
            <Box sx={{ p: { xs: 1, sm: 1.25 }, bgcolor: '#ECFDF5', color: '#059669', borderRadius: 3, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <FlashOnRoundedIcon sx={{ fontSize: { xs: 26, sm: 32 } }} />
            </Box>
            <Box sx={{ minWidth: 0 }}>
              <Typography variant="h5" sx={{ fontWeight: 900, color: '#0F172A', letterSpacing: '-0.3px', fontSize: { xs: '1.15rem', sm: '1.6rem' } }}>
                Direct Manual Approval
              </Typography>
              <Typography variant="body2" sx={{ color: '#64748B', fontWeight: 600, mt: 0.2 }}>
                Choose a project, pick the stage, and tap the pieces to approve them.
              </Typography>
            </Box>
          </Box>
          {isDialog && onClose && (
            <IconButton onClick={onClose} size="medium" sx={{ border: '1px solid #E2E8F0', bgcolor: '#F8FAFC', width: 40, height: 40, flexShrink: 0, '&:hover': { bgcolor: '#F1F5F9' } }}>
              <CloseRoundedIcon />
            </IconButton>
          )}
        </Box>

        {/* Project Selector, Category Filter & Search */}
        <Grid container spacing={2} sx={{ alignItems: 'center' }}>
          <Grid size={{ xs: 12, lg: selectedProjectId ? 5 : 12 }}>
            <Autocomplete
              options={projects && Array.isArray(projects) ? projects.filter((p: any) => p.status !== 'cancelled') : []}
              getOptionLabel={(option: any) => {
                if (!option) return '';
                if (typeof option === 'string') return option;
                return `${option.name || 'Unnamed Project'} (${option.projectId || option.id || 'N/A'}) - ${option.clientName || 'Client'}`;
              }}
              isOptionEqualToValue={(option: any, value: any) => option?.id === value?.id}
              value={selectedProject}
              onChange={(_, newValue) => {
                setSelectedProjectId(newValue ? newValue.id : '');
                setSelectedCategory('All');
                setSelectedKeys(new Set());
                setSelectedStageFilter('');
                setViewFrom('');
                setViewTo('');
                setSelectFrom('');
                setSelectTo('');
              }}
              renderOption={(props: any, option: any) => {
                const { key, ...restProps } = props;
                return (
                  <li key={key} {...restProps}>
                    <Box sx={{ py: 1 }}>
                      <Typography variant="body1" sx={{ fontWeight: 800, color: '#0F172A', fontSize: '1rem' }}>
                        {option.name || 'Unnamed Project'}
                      </Typography>
                      <Typography variant="body2" sx={{ color: '#64748B', fontWeight: 600 }}>
                        Client: {option.clientName || 'N/A'} {option.projectId ? `• ID: ${option.projectId}` : ''}
                      </Typography>
                    </Box>
                  </li>
                );
              }}
              renderInput={(params) => (
                <TextField 
                  {...params} 
                  placeholder="Select Work Order Project..."
                  sx={{ 
                    bgcolor: '#F8FAFC', 
                    borderRadius: 3,
                    '& .MuiOutlinedInput-root': { borderRadius: 3, fontSize: '1.05rem', fontWeight: 700 }
                  }}
                />
              )}
            />
          </Grid>

          {/* Category Selector (Allows separate selection + range approval when project has multiple categories) */}
          {selectedProjectId && (
            <Grid size={{ xs: 12, sm: 6, lg: 3.5 }}>
              <FormControl fullWidth sx={{ bgcolor: '#F8FAFC', borderRadius: 3 }}>
                <InputLabel sx={{ fontWeight: 700 }}>Slab Category</InputLabel>
                <Select
                  label="Slab Category"
                  value={categoryOptions.find(c => c.name.toLowerCase() === selectedCategory.toLowerCase())?.name || 'All'}
                  onChange={(e) => handleSelectCategory(String(e.target.value))}
                  sx={{ borderRadius: 3, fontWeight: 700, fontSize: '0.96rem' }}
                >
                  <MenuItem value="All">
                    All Categories ({totalPiecesInProject} Pieces)
                  </MenuItem>
                  {categoryOptions.map(cat => (
                    <MenuItem key={cat.name} value={cat.name}>
                      {cat.name} ({cat.pieces} pcs)
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
          )}

          {/* Quick Search */}
          {selectedProjectId && (
            <Grid size={{ xs: 12, sm: 6, lg: 3.5 }}>
              <TextField
                fullWidth
                placeholder="Search by piece name, serial, size..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                slotProps={{
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchIcon sx={{ fontSize: 22, color: '#64748B' }} />
                      </InputAdornment>
                    ),
                    sx: { bgcolor: '#F8FAFC', borderRadius: 3, fontSize: '1rem', fontWeight: 600 }
                  }
                }}
              />
            </Grid>
          )}

          {/* Top View Serial Range Bar (Inspect e.g. 340 to 350 directly) */}
          {selectedProjectId && (
            <Grid size={{ xs: 12 }}>
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 1.5,
                  flexWrap: 'wrap',
                  bgcolor: '#F8FAFC',
                  px: { xs: 1.5, sm: 2 },
                  py: 1.1,
                  borderRadius: 3,
                  border: '1px solid #E2E8F0'
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap', width: { xs: '100%', sm: 'auto' } }}>
                  <Typography variant="caption" sx={{ fontWeight: 800, color: '#334155', fontSize: '0.8rem', whiteSpace: 'nowrap', width: { xs: '100%', sm: 'auto' } }}>
                    View Pieces Range #:
                  </Typography>
                  <TextField
                    size="small"
                    type="number"
                    placeholder="From (e.g. 340)"
                    value={viewFrom}
                    onChange={(e) => setViewFrom(e.target.value)}
                    slotProps={{ htmlInput: { min: 1, max: Math.max(1, totalPiecesInScope) } }}
                    sx={{
                      flex: { xs: '1 1 95px', sm: 'none' },
                      width: { xs: 'auto', sm: 135 },
                      bgcolor: '#FFFFFF',
                      '& .MuiOutlinedInput-root': { borderRadius: 2, fontSize: '0.85rem', fontWeight: 700 }
                    }}
                  />
                  <Typography variant="caption" sx={{ fontWeight: 800, color: '#64748B' }}>to</Typography>
                  <TextField
                    size="small"
                    type="number"
                    placeholder="To (e.g. 350)"
                    value={viewTo}
                    onChange={(e) => setViewTo(e.target.value)}
                    slotProps={{ htmlInput: { min: 1, max: Math.max(1, totalPiecesInScope) } }}
                    sx={{
                      flex: { xs: '1 1 95px', sm: 'none' },
                      width: { xs: 'auto', sm: 135 },
                      bgcolor: '#FFFFFF',
                      '& .MuiOutlinedInput-root': { borderRadius: 2, fontSize: '0.85rem', fontWeight: 700 }
                    }}
                  />
                  {(viewFrom || viewTo) && (
                    <Button
                      size="small"
                      onClick={() => {
                        setViewFrom('');
                        setViewTo('');
                      }}
                      sx={{ textTransform: 'none', fontWeight: 800, fontSize: '0.8rem', color: '#DC2626', minWidth: 'auto', px: 1 }}
                    >
                      Show All
                    </Button>
                  )}
                </Box>
                <Typography variant="caption" sx={{ color: '#64748B', fontWeight: 600 }}>
                  {selectedCategory !== 'All' ? (
                    <>
                      Category <strong style={{ color: '#0F172A' }}>{selectedCategory}</strong>: <strong style={{ color: '#0F172A' }}>{totalPiecesInScope}</strong> / {totalPiecesInProject} Pieces
                    </>
                  ) : (
                    <>
                      Total Pieces: <strong style={{ color: '#0F172A' }}>{totalPiecesInProject}</strong>
                    </>
                  )}
                </Typography>
              </Box>
            </Grid>
          )}
        </Grid>

        {/* Project Progress Bar */}
        {selectedProject && (
          <Box sx={{ mt: 3, pt: 2.5, borderTop: '1px solid #F1F5F9' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
              <Typography variant="body2" sx={{ fontWeight: 800, color: '#334155', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                Overall Project Progress
              </Typography>
              <Typography variant="body1" sx={{ fontWeight: 900, color: projectProgressPct === 100 ? '#059669' : '#0284C7' }}>
                {projectProgressPct}% Completed
              </Typography>
            </Box>
            <LinearProgress 
              variant="determinate" 
              value={projectProgressPct} 
              sx={{ 
                height: 10, 
                borderRadius: 5, 
                bgcolor: '#E2E8F0',
                '& .MuiLinearProgress-bar': { bgcolor: projectProgressPct === 100 ? '#059669' : '#0284C7', borderRadius: 5 }
              }} 
            />
          </Box>
        )}
      </Paper>

      {/* PRODUCT / CATEGORY LIST PICKER (Shown prominently when project has multiple categories so user can open any category list & select its #1..#N range immediately) */}
      {selectedProjectId && categoryOptions.length > 1 && (
        <Box sx={{ mb: 3 }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 900, color: '#1E293B', mb: 1.25, display: 'flex', alignItems: 'center', gap: 1 }}>
            <LayersIcon sx={{ fontSize: 20, color: '#0284C7' }} />
            Product Categories in this Order — Tap to Open Product List &amp; Range:
          </Typography>
          <Box sx={{ display: 'flex', gap: 1.25, flexWrap: 'wrap' }}>
            <Chip
              clickable
              onClick={() => handleSelectCategory('All')}
              label={`All Products (${totalPiecesInProject} pcs)`}
              sx={{
                fontWeight: 800,
                fontSize: { xs: '0.8rem', sm: '0.86rem' },
                minHeight: 36,
                height: 'auto',
                maxWidth: '100%',
                px: 1,
                borderRadius: 2.5,
                bgcolor: selectedCategory === 'All' ? '#0F172A' : '#FFFFFF',
                color: selectedCategory === 'All' ? '#FFFFFF' : '#334155',
                border: selectedCategory === 'All' ? '1.5px solid #0F172A' : '1.5px solid #CBD5E1',
                '& .MuiChip-label': { whiteSpace: 'normal', py: 0.4 },
                '&:hover, &.Mui-focusVisible': {
                  bgcolor: selectedCategory === 'All' ? '#0F172A' : '#F1F5F9'
                }
              }}
            />
            {categoryOptions.map((cat) => {
              const isCatActive = selectedCategory.toLowerCase() === cat.name.toLowerCase();
              return (
                <Chip
                  key={cat.name}
                  clickable
                  onClick={() => handleSelectCategory(cat.name)}
                  label={`${cat.name} (#1–#${cat.pieces} • ${cat.pieces} pcs)`}
                  sx={{
                    fontWeight: 800,
                    fontSize: { xs: '0.8rem', sm: '0.86rem' },
                    minHeight: 36,
                    height: 'auto',
                    maxWidth: '100%',
                    px: 1,
                    borderRadius: 2.5,
                    bgcolor: isCatActive ? '#0284C7' : '#FFFFFF',
                    color: isCatActive ? '#FFFFFF' : '#0F172A',
                    border: isCatActive ? '1.5px solid #0284C7' : '1.5px solid #BAE6FD',
                    boxShadow: isCatActive ? '0 4px 12px rgba(2, 132, 199, 0.25)' : 'none',
                    '& .MuiChip-label': { whiteSpace: 'normal', py: 0.4 },
                    '&:hover, &.Mui-focusVisible': {
                      bgcolor: isCatActive ? '#0369A1' : '#F0F9FF'
                    }
                  }}
                />
              );
            })}
          </Box>
        </Box>
      )}

      {/* 2. MCQ STEP 1: CHOOSE TARGET STAGE (LARGE INTERACTIVE MCQ TILES) */}
      {selectedProjectId && (
        <Box sx={{ mb: 3 }}>
          <Typography variant="h6" sx={{ fontWeight: 900, color: '#1E293B', mb: 1.5, display: 'flex', alignItems: 'center', gap: 1 }}>
            <Box component="span" sx={{ bgcolor: '#059669', color: '#FFF', borderRadius: '50%', width: 26, height: 26, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.85rem' }}>
              1
            </Box>
            Select Stage to Approve (MCQ Choice):
          </Typography>

          <Grid container spacing={2}>
            {stagesForCards.map(stg => {
              const isSelected = selectedStageFilter === stg.name;
              const pendingCount = (scopedStagePendingMap.get(stg.name) || []).length;

              return (
                <Grid size={{ xs: 12, sm: 6, lg: 4 }} key={stg.name}>
                  <Card
                    onClick={() => {
                      if (selectedStageFilter === stg.name) {
                        setSelectedStageFilter('');
                        setSelectedKeys(new Set());
                      } else {
                        setSelectedStageFilter(stg.name);
                        setSelectedKeys(new Set());
                      }
                    }}
                    sx={{
                      cursor: 'pointer',
                      borderRadius: 3.5,
                      border: '2.5px solid',
                      borderColor: isSelected ? stg.color : '#E2E8F0',
                      bgcolor: isSelected ? stg.bg : '#FFFFFF',
                      boxShadow: isSelected ? `0 6px 20px ${stg.color}30` : '0 2px 8px rgba(0,0,0,0.03)',
                      transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                      transform: isSelected ? 'translateY(-2px)' : 'none',
                      '&:hover': {
                        borderColor: stg.color,
                        boxShadow: `0 6px 16px ${stg.color}25`
                      }
                    }}
                  >
                    <CardContent sx={{ p: { xs: 1.75, sm: 2.5 }, pb: { xs: '14px !important', sm: '20px !important' }, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1.25 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Box sx={{ 
                          p: 1.5, 
                          borderRadius: 2.5, 
                          bgcolor: isSelected ? stg.color : '#F1F5F9', 
                          color: isSelected ? '#FFFFFF' : stg.color,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}>
                          {stg.icon}
                        </Box>
                        <Box>
                          <Typography variant="h6" sx={{ fontWeight: 900, color: '#0F172A', fontSize: '1.1rem', lineHeight: 1.2 }}>
                            {stg.label}
                          </Typography>
                          <Typography variant="body2" sx={{ color: pendingCount > 0 ? (isSelected ? stg.color : '#64748B') : '#94A3B8', fontWeight: 800, mt: 0.3 }}>
                            {pendingCount > 0 ? `${pendingCount} Pieces Pending` : 'All Completed ✓'}
                          </Typography>
                        </Box>
                      </Box>

                      {/* Radio / Check Circle */}
                      <Box sx={{ 
                        width: 28, 
                        height: 28, 
                        borderRadius: '50%', 
                        border: '2px solid',
                        borderColor: isSelected ? stg.color : '#CBD5E1',
                        bgcolor: isSelected ? stg.color : 'transparent',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#FFF'
                      }}>
                        {isSelected && <CheckRoundedIcon sx={{ fontSize: 18 }} />}
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
              );
            })}
          </Grid>
        </Box>
      )}

      {/* 3. MCQ STEP 2: SELECT PIECES TO APPROVE */}
      {selectedProjectId && selectedStageFilter && (
        <Box sx={{ mb: 2.5 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1.5, mb: 2 }}>
            <Typography variant="h6" sx={{ fontWeight: 900, color: '#1E293B', display: 'flex', alignItems: 'center', gap: 1 }}>
              <Box component="span" sx={{ bgcolor: '#059669', color: '#FFF', borderRadius: '50%', width: 26, height: 26, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.85rem' }}>
                2
              </Box>
              Tap Pieces to Approve for {selectedStageLabel}
              {selectedCategory !== 'All' ? ` (${selectedCategory})` : ''}:
            </Typography>

            {/* Quick Action: Select Range + Select All in Stage */}
            {currentStagePendingCount > 0 && (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, flexWrap: 'wrap', width: { xs: '100%', sm: 'auto' } }}>
                <Box
                  sx={{
                    width: { xs: '100%', sm: 'auto' },
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1,
                    flexWrap: 'wrap',
                    bgcolor: '#FFFFFF',
                    px: 1.5,
                    py: 0.75,
                    borderRadius: 2.5,
                    border: '1.5px solid #CBD5E1'
                  }}
                >
                  <Typography variant="caption" sx={{ fontWeight: 800, color: '#0F172A', whiteSpace: 'nowrap', width: { xs: '100%', sm: 'auto' } }}>
                    Select Range #:
                  </Typography>
                  <TextField
                    size="small"
                    type="number"
                    placeholder="From (250)"
                    value={selectFrom}
                    onChange={(e) => setSelectFrom(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') applySelectRange('select');
                    }}
                    slotProps={{ htmlInput: { min: 1, max: Math.max(1, totalPiecesInScope) } }}
                    sx={{
                      flex: { xs: '1 1 85px', sm: 'none' },
                      width: { xs: 'auto', sm: 108 },
                      '& .MuiOutlinedInput-root': { borderRadius: 2, fontSize: '0.84rem', fontWeight: 700, bgcolor: '#F8FAFC' }
                    }}
                  />
                  <Typography variant="caption" sx={{ fontWeight: 800, color: '#64748B' }}>to</Typography>
                  <TextField
                    size="small"
                    type="number"
                    placeholder="To (500)"
                    value={selectTo}
                    onChange={(e) => setSelectTo(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') applySelectRange('select');
                    }}
                    slotProps={{ htmlInput: { min: 1, max: Math.max(1, totalPiecesInScope) } }}
                    sx={{
                      flex: { xs: '1 1 85px', sm: 'none' },
                      width: { xs: 'auto', sm: 108 },
                      '& .MuiOutlinedInput-root': { borderRadius: 2, fontSize: '0.84rem', fontWeight: 700, bgcolor: '#F8FAFC' }
                    }}
                  />
                  <Button
                    size="small"
                    variant="contained"
                    onClick={() => applySelectRange('select')}
                    sx={{
                      width: { xs: '100%', sm: 'auto' },
                      borderRadius: 2,
                      textTransform: 'none',
                      fontWeight: 800,
                      fontSize: '0.82rem',
                      bgcolor: '#059669',
                      px: 1.75,
                      '&:hover': { bgcolor: '#047857' }
                    }}
                  >
                    Select Range
                  </Button>
                  {(selectFrom || selectTo) && (
                    <>
                      <Button
                        size="small"
                        variant="text"
                        onClick={() => applySelectRange('deselect')}
                        sx={{ textTransform: 'none', fontWeight: 700, fontSize: '0.78rem', color: '#DC2626', minWidth: 'auto', px: 0.75 }}
                      >
                        Unselect
                      </Button>
                      <Button
                        size="small"
                        variant="text"
                        onClick={() => {
                          setViewFrom(selectFrom);
                          setViewTo(selectTo);
                        }}
                        sx={{ textTransform: 'none', fontWeight: 700, fontSize: '0.78rem', color: '#0284C7', minWidth: 'auto', px: 0.75 }}
                      >
                        View
                      </Button>
                    </>
                  )}
                </Box>

                <Button
                  variant={isCurrentStageAllSelected ? "contained" : "outlined"}
                  onClick={toggleSelectAllCurrentStage}
                  startIcon={<DoneAllIcon />}
                  sx={{
                    width: { xs: '100%', sm: 'auto' },
                    borderRadius: 2.5,
                    px: 2.5,
                    py: 0.8,
                    fontWeight: 800,
                    fontSize: '0.88rem',
                    textTransform: 'none',
                    bgcolor: isCurrentStageAllSelected ? '#059669' : '#FFFFFF',
                    color: isCurrentStageAllSelected ? '#FFFFFF' : '#059669',
                    borderColor: '#059669',
                    '&:hover': {
                      bgcolor: isCurrentStageAllSelected ? '#047857' : '#ECFDF5',
                      borderColor: '#047857'
                    }
                  }}
                >
                  {isCurrentStageAllSelected 
                    ? `Deselect All ${selectedStageLabel}` 
                    : `✓ Select All ${selectedStageLabel} (${currentStagePendingCount})`}
                </Button>
              </Box>
            )}
          </Box>

          {/* TOP APPROVAL ACTION BAR (When pieces are selected) */}
          {selectedKeys.size > 0 && (
            <Paper
              elevation={0}
              sx={{
                p: { xs: 2, sm: 2.5 },
                mb: 2.5,
                borderRadius: 3.5,
                bgcolor: '#0F172A',
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 2,
                flexWrap: 'wrap',
                border: '1.5px solid #334155',
                boxShadow: '0 4px 16px rgba(0,0,0,0.1)'
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <Box sx={{ p: 0.8, bgcolor: '#059669', color: '#FFF', borderRadius: 2, display: 'flex', alignItems: 'center' }}>
                  <FlashOnRoundedIcon sx={{ fontSize: 22 }} />
                </Box>
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 900, color: '#FFFFFF', lineHeight: 1.2, fontSize: '1.15rem' }}>
                    {selectedKeys.size} Selected
                  </Typography>
                  <Typography variant="body2" sx={{ color: '#94A3B8', fontWeight: 600 }}>
                    {uniquePieceCount} Piece{uniquePieceCount > 1 ? 's' : ''} in {selectedStageLabel}
                  </Typography>
                </Box>
              </Box>

              <TextField
                size="small"
                placeholder="Remarks (e.g. Verified by Admin)..."
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                sx={{
                  flex: 1,
                  minWidth: { xs: '100%', sm: 220 },
                  bgcolor: '#1E293B',
                  borderRadius: 2.5,
                  '& .MuiInputBase-input': { color: '#FFFFFF', fontSize: '0.9rem', py: 1 },
                  '& .MuiOutlinedInput-notchedOutline': { borderColor: '#475569' }
                }}
              />

              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap', width: { xs: '100%', sm: 'auto' } }}>
                <Button
                  size="small"
                  onClick={() => setSelectedKeys(new Set())}
                  sx={{ color: '#94A3B8', textTransform: 'none', fontWeight: 700, fontSize: '0.9rem', '&:hover': { color: '#FFF' } }}
                >
                  Clear
                </Button>

                <Button
                  variant="contained"
                  disabled={isApproving}
                  onClick={handleBulkApprove}
                  startIcon={isApproving ? <CircularProgress size={18} color="inherit" /> : <DoneAllIcon />}
                  sx={{
                    flex: { xs: 1, sm: 'none' },
                    borderRadius: 3,
                    bgcolor: '#059669',
                    color: '#FFFFFF',
                    fontWeight: 900,
                    fontSize: '0.95rem',
                    textTransform: 'none',
                    px: 3,
                    py: 1.1,
                    boxShadow: '0 4px 14px rgba(5, 150, 105, 0.4)',
                    '&:hover': { bgcolor: '#047857' }
                  }}
                >
                  {isApproving ? 'Approving...' : `Confirm & Approve (${selectedKeys.size})`}
                </Button>
              </Box>
            </Paper>
          )}
        </Box>
      )}

      {/* 4. SLAB & PIECES CARDS (LARGE MCQ TILES) */}
      {!selectedProjectId ? (
        <Paper elevation={0} sx={{ p: 7, textAlign: 'center', bgcolor: '#F8FAFC', borderRadius: 4, border: '2px dashed #CBD5E1' }}>
          <Box sx={{ p: 2, bgcolor: '#EFF6FF', color: '#0284C7', borderRadius: '50%', width: 72, height: 72, mx: 'auto', mb: 2, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <FolderSpecialIcon sx={{ fontSize: 44 }} />
          </Box>
          <Typography variant="h5" sx={{ fontWeight: 800, color: '#1E293B', mb: 1 }}>
            Select a Project to Start Manual Approval
          </Typography>
          <Typography variant="body1" sx={{ color: '#64748B', maxWidth: 460, mx: 'auto', fontWeight: 500 }}>
            Choose an active work order from the dropdown above to view its pieces and approve stages directly.
          </Typography>
        </Paper>
      ) : isSlabsLoading && !projectSlabs ? (
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', py: 8, gap: 2 }}>
          <CircularProgress size={44} sx={{ color: '#059669' }} />
          <Typography variant="body1" sx={{ color: '#64748B', fontWeight: 800 }}>Loading slabs & pieces...</Typography>
        </Box>
      ) : !projectSlabs || projectSlabs.length === 0 ? (
        <Paper elevation={0} sx={{ p: 4, textAlign: 'center', bgcolor: '#FEF3C7', borderRadius: 4, border: '1px solid #FCD34D' }}>
          <Typography variant="h6" sx={{ fontWeight: 800, color: '#92400E' }}>No Slabs Found for this Project</Typography>
          <Typography variant="body2" sx={{ color: '#78350F', mt: 0.5 }}>
            Please create slabs and pieces under this project in Active Work Orders before running manual approvals.
          </Typography>
        </Paper>
      ) : !selectedStageFilter ? (
        <Paper elevation={0} sx={{ p: 5, textAlign: 'center', bgcolor: '#F8FAFC', borderRadius: 4, border: '2px dashed #CBD5E1' }}>
          <Typography variant="h6" sx={{ fontWeight: 800, color: '#334155', mb: 0.5 }}>
            👆 Step 1 me se kisi ek Stage par tap karein
          </Typography>
          <Typography variant="body1" sx={{ color: '#64748B', maxWidth: 480, mx: 'auto', fontWeight: 500 }}>
            Upar diye gaye <b>Production</b> ya <b>{finishDisplayLabel}</b> card par click karke pieces load karein.
          </Typography>
        </Paper>
      ) : (() => {
        const displayedEntries = filteredSlabEntries.slice(0, visibleSlabsLimit);
        const remainingSlabsCount = Math.max(0, filteredSlabEntries.length - displayedEntries.length);

        return (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          {filteredSlabEntries.length > 0 && (
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1 }}>
              <Typography variant="caption" sx={{ color: '#475569', fontWeight: 800 }}>
                Showing {displayedEntries.length} of {filteredSlabEntries.length} Slab(s)
                {selectedCategory !== 'All' ? ` in ${selectedCategory}` : ''}
                {hasViewFilter ? ` (Piece Range #${minViewSerial}–#${maxViewSerial === Number.MAX_SAFE_INTEGER ? totalPiecesInScope : maxViewSerial})` : ''}
              </Typography>
              {filteredSlabEntries.length > 10 && (
                <Box sx={{ display: 'flex', gap: 1 }}>
                  <Button
                    size="small"
                    onClick={() => setCollapsedSlabIds(new Set(filteredSlabEntries.map(({ slab }) => slab.id)))}
                    sx={{ textTransform: 'none', fontWeight: 700, fontSize: '0.78rem' }}
                  >
                    Collapse All
                  </Button>
                  <Button
                    size="small"
                    onClick={() => setCollapsedSlabIds(new Set())}
                    sx={{ textTransform: 'none', fontWeight: 700, fontSize: '0.78rem' }}
                  >
                    Expand All
                  </Button>
                </Box>
              )}
            </Box>
          )}

          {filteredSlabEntries.length === 0 ? (
            <Paper elevation={0} sx={{ p: 4, textAlign: 'center', bgcolor: '#F8FAFC', borderRadius: 4, border: '1.5px dashed #CBD5E1' }}>
              <Typography variant="body1" sx={{ color: '#475569', fontWeight: 800 }}>
                No pieces matched your View Range or Search filter.
              </Typography>
              <Button
                size="small"
                onClick={() => {
                  setViewFrom('');
                  setViewTo('');
                  setSearchQuery('');
                }}
                sx={{ mt: 1, textTransform: 'none', fontWeight: 800 }}
              >
                Reset Filters
              </Button>
            </Paper>
          ) : (
            displayedEntries.map(({ slab, slabPieces }) => (
              <SlabApprovalCard
                key={slab.id}
                slab={slab}
                slabPieces={slabPieces}
                selectedStageFilter={selectedStageFilter}
                selectedStageLabel={selectedStageLabel}
                isCollapsed={collapsedSlabIds.has(slab.id)}
                pieceSerialMap={pieceSerialMap}
                isStageDoneFast={isStageDoneFast}
                selectedKeySig={selectedKeySigBySlab.get(slab.id) || ''}
                toggleCollapseSlab={toggleCollapseSlab}
                toggleSlabForCurrentStage={toggleSlabForCurrentStage}
                toggleKey={toggleKey}
              />
            ))
          )}
          {remainingSlabsCount > 0 && (
            <Box sx={{ display: 'flex', justifyContent: 'center', gap: 1.5, flexWrap: 'wrap', pt: 1 }}>
              <Button
                variant="outlined"
                onClick={() => setVisibleSlabsLimit((prev) => prev + 25)}
                sx={{ borderRadius: 2.5, textTransform: 'none', fontWeight: 800, px: 3 }}
              >
                Show Next {Math.min(25, remainingSlabsCount)} Slabs ({remainingSlabsCount} more)
              </Button>
              <Button
                variant="text"
                onClick={() => setVisibleSlabsLimit(filteredSlabEntries.length)}
                sx={{ borderRadius: 2.5, textTransform: 'none', fontWeight: 800, color: '#475569' }}
              >
                Show All ({filteredSlabEntries.length})
              </Button>
            </Box>
          )}
        </Box>
        );
      })()}

      {/* 5. BOTTOM APPROVAL BAR (Static, at the end of the page so user scrolled to the bottom doesn't need to scroll up) */}
      {selectedKeys.size > 0 && (
        <Paper
          elevation={0}
          sx={{
            mt: 4,
            mb: 2,
            bgcolor: '#0F172A',
            color: '#FFFFFF',
            p: { xs: 2.5, sm: 3 },
            borderRadius: 4,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 2.5,
            boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
            border: '1.5px solid #334155',
            flexWrap: 'wrap'
          }}
        >
          {/* Selected Count: "⚡ 12 Selected (8 Pieces)" - NO "Approval(s) Selected" */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Box sx={{ p: 0.8, bgcolor: '#059669', color: '#FFF', borderRadius: 2, display: 'flex', alignItems: 'center' }}>
              <FlashOnRoundedIcon sx={{ fontSize: 22 }} />
            </Box>
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 900, color: '#FFFFFF', lineHeight: 1.2, fontSize: '1.15rem' }}>
                {selectedKeys.size} Selected
              </Typography>
              <Typography variant="body2" sx={{ color: '#94A3B8', fontWeight: 600 }}>
                {uniquePieceCount} Piece{uniquePieceCount > 1 ? 's' : ''} in {selectedStageFilter}
              </Typography>
            </Box>
          </Box>

          {/* Remarks Field */}
          <TextField
            size="small"
            placeholder="Remarks (e.g. Verified by Admin)..."
            value={remarks}
            onChange={(e) => setRemarks(e.target.value)}
            sx={{
              flex: 1,
              minWidth: { xs: '100%', sm: 200 },
              bgcolor: '#1E293B',
              borderRadius: 2.5,
              '& .MuiInputBase-input': { color: '#FFFFFF', fontSize: '0.9rem', py: 1 },
              '& .MuiOutlinedInput-notchedOutline': { borderColor: '#475569' }
            }}
          />

          {/* Actions */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap', width: { xs: '100%', sm: 'auto' } }}>
            <Button
              size="small"
              onClick={() => setSelectedKeys(new Set())}
              sx={{ color: '#94A3B8', textTransform: 'none', fontWeight: 700, fontSize: '0.9rem', '&:hover': { color: '#FFF' } }}
            >
              Clear
            </Button>

            <Button
              variant="contained"
              disabled={isApproving}
              onClick={handleBulkApprove}
              startIcon={isApproving ? <CircularProgress size={18} color="inherit" /> : <DoneAllIcon />}
              sx={{
                flex: { xs: 1, sm: 'none' },
                borderRadius: 3,
                bgcolor: '#059669',
                color: '#FFFFFF',
                fontWeight: 900,
                fontSize: '0.95rem',
                textTransform: 'none',
                px: 3,
                py: 1.1,
                boxShadow: '0 4px 14px rgba(5, 150, 105, 0.4)',
                '&:hover': { bgcolor: '#047857' }
              }}
            >
              {isApproving ? 'Approving...' : `Confirm & Approve (${selectedKeys.size})`}
            </Button>
          </Box>
        </Paper>
      )}
    </Box>
  );
};

export default ManualApproval;
