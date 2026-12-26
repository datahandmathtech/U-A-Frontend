import React, { useState, useMemo } from 'react';
import {
  Box, Typography, Paper, Grid, Button, Chip, TextField,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Checkbox, IconButton, InputAdornment, Snackbar, Alert, Divider,
  Dialog, DialogTitle, DialogContent, DialogActions, Tooltip, Card, Stack, Collapse
} from '@mui/material';
import { useResponsive } from '../../utils/responsive';
import { getPolishingLabelForSlabs } from '../../utils/stageLabels';
import KeyboardArrowDownRoundedIcon from '@mui/icons-material/KeyboardArrowDownRounded';
import KeyboardArrowUpRoundedIcon from '@mui/icons-material/KeyboardArrowUpRounded';
import DirectionsCarRoundedIcon from '@mui/icons-material/DirectionsCarRounded';
import PersonRoundedIcon from '@mui/icons-material/PersonRounded';
import CalendarMonthRoundedIcon from '@mui/icons-material/CalendarMonthRounded';
import AccessTimeRoundedIcon from '@mui/icons-material/AccessTimeRounded';
import DescriptionRoundedIcon from '@mui/icons-material/DescriptionRounded';
import LocalShippingRoundedIcon from '@mui/icons-material/LocalShippingRounded';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import Inventory2RoundedIcon from '@mui/icons-material/Inventory2Rounded';
import CheckRoundedIcon from '@mui/icons-material/CheckRounded';
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import VisibilityRoundedIcon from '@mui/icons-material/VisibilityRounded';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import PrintRoundedIcon from '@mui/icons-material/PrintRounded';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import LayersRoundedIcon from '@mui/icons-material/LayersRounded';
import { useNavigate } from 'react-router-dom';
import { useDispatchBoxesMutation, useDeleteProductionLogMutation, useGetProjectByIdQuery } from '../../store/apiSlice';

interface DispatchWorkspaceProps {
  projectId: string;
  projectName: string;
  slab: any;
  slabs?: any[];
  productionLogs: any[];
  onRefresh: () => void;
}

const parsePieceArea = (sizeStr?: any): number => {
  if (!sizeStr || typeof sizeStr !== 'string') return 2.08;
  const sqftMatch = sizeStr.match(/([\d\.]+)\s*Sq\.?Ft/i);
  if (sqftMatch) return parseFloat(sqftMatch[1]);
  const lMatch = sizeStr.match(/([\d\.]+)\s*L/i);
  const wMatch = sizeStr.match(/([\d\.]+)\s*W/i);
  if (lMatch && wMatch) {
    const l = parseFloat(lMatch[1]);
    const w = parseFloat(wMatch[1]);
    const sLower = sizeStr.toLowerCase();
    const sWithoutThick = sLower.split('|')[0].replace(/\s*x\s*\d+\s*mm/gi, '');
    if (sWithoutThick.includes('mm')) return Number(((l * w) / 92903.04).toFixed(2));
    if (sWithoutThick.includes('feet') || sWithoutThick.includes('ft')) return Number((l * w).toFixed(2));
    return Number(((l * w) / 144).toFixed(2));
  }
  return 2.08;
};

const getLocalDateString = () => {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

const getLocalTimeString = () => {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

interface DirectStonePiecePickerProps {
  stone: any;
  selectedPieceIdSet: Set<string>;
  dispatchedPieceBatchMap: Map<string, { batchNumber: number; vehicleNumber: string }>;
  rangeState: { from: string; to: string };
  onRangeChange: (field: 'from' | 'to', value: string) => void;
  onApplyRange: () => void;
  onTogglePiece: (pieceId: string) => void;
  onSelectAllReadyInStone: () => void;
  onClearStoneSelection: () => void;
}

const DirectStonePiecePicker: React.FC<DirectStonePiecePickerProps> = ({
  stone,
  selectedPieceIdSet,
  dispatchedPieceBatchMap,
  rangeState,
  onRangeChange,
  onApplyRange,
  onTogglePiece,
  onSelectAllReadyInStone,
  onClearStoneSelection
}) => {
  const pieces: any[] = stone.pieces || [];
  const readyPieces = pieces.filter((p) => !dispatchedPieceBatchMap.has(p.id));
  const selectedInStoneCount = readyPieces.filter((p) => selectedPieceIdSet.has(p.id)).length;

  return (
    <Box sx={{ p: { xs: 1.25, sm: 1.75 }, bgcolor: '#F8FAFC', borderTop: '1px solid #E2E8F0' }}>
      {/* Range & Quick Select Bar */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1, mb: 1.5 }}>
        <Typography variant="caption" sx={{ fontWeight: 800, color: '#0F172A' }}>
          Internal Pieces in {stone.boxName} ({selectedInStoneCount}/{readyPieces.length} Ready Selected
          {pieces.length > readyPieces.length ? ` • ${pieces.length - readyPieces.length} Sent` : ''})
        </Typography>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, flexWrap: 'wrap' }}>
          {readyPieces.length > 1 && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, bgcolor: '#FFFFFF', px: 1, py: 0.35, borderRadius: 2, border: '1px solid #CBD5E1' }}>
              <Typography variant="caption" sx={{ fontWeight: 700, color: '#475569' }}>#</Typography>
              <TextField
                size="small"
                type="number"
                placeholder="1"
                value={rangeState.from}
                onChange={(e) => onRangeChange('from', e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') onApplyRange();
                }}
                slotProps={{ htmlInput: { min: 1, max: pieces.length } }}
                sx={{ width: 62, '& .MuiOutlinedInput-root': { height: 28, fontSize: '0.78rem', fontWeight: 700 } }}
              />
              <Typography variant="caption" sx={{ fontWeight: 700, color: '#64748B' }}>to</Typography>
              <TextField
                size="small"
                type="number"
                placeholder={String(pieces.length)}
                value={rangeState.to}
                onChange={(e) => onRangeChange('to', e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') onApplyRange();
                }}
                slotProps={{ htmlInput: { min: 1, max: pieces.length } }}
                sx={{ width: 62, '& .MuiOutlinedInput-root': { height: 28, fontSize: '0.78rem', fontWeight: 700 } }}
              />
              <Button
                size="small"
                variant="contained"
                onClick={onApplyRange}
                sx={{ minHeight: 28, px: 1.25, py: 0.25, fontSize: '0.74rem', fontWeight: 800, textTransform: 'none', bgcolor: '#0284C7', boxShadow: 'none' }}
              >
                Pick Range
              </Button>
            </Box>
          )}

          {readyPieces.length > 0 && (
            <Button
              size="small"
              variant="outlined"
              onClick={selectedInStoneCount === readyPieces.length ? onClearStoneSelection : onSelectAllReadyInStone}
              sx={{
                minHeight: 28,
                px: 1.25,
                py: 0.25,
                fontSize: '0.74rem',
                fontWeight: 800,
                textTransform: 'none',
                borderColor: '#059669',
                color: '#059669',
                bgcolor: '#FFFFFF'
              }}
            >
              {selectedInStoneCount === readyPieces.length ? 'Clear Stone' : `Select All Ready (${readyPieces.length})`}
            </Button>
          )}
        </Box>
      </Box>

      {/* Individual Piece Grid */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 1, maxHeight: 320, overflowY: 'auto', pr: 0.25 }}>
        {pieces.map((p: any, idx: number) => {
          const sentInfo = dispatchedPieceBatchMap.get(p.id);
          const isPieceSent = Boolean(sentInfo);
          const isPieceSelected = !isPieceSent && selectedPieceIdSet.has(p.id);
          const pieceArea = parsePieceArea(p.size || stone.boxSize).toFixed(2);
          const serialNo = idx + 1;

          return (
            <Box
              key={p.id || idx}
              onClick={() => {
                if (!isPieceSent) onTogglePiece(p.id);
              }}
              sx={{
                p: 1,
                borderRadius: 2,
                border: '1.5px solid',
                borderColor: isPieceSent ? '#E2E8F0' : isPieceSelected ? '#059669' : '#CBD5E1',
                bgcolor: isPieceSent ? '#F1F5F9' : isPieceSelected ? '#ECFDF5' : '#FFFFFF',
                opacity: isPieceSent ? 0.72 : 1,
                cursor: isPieceSent ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'flex-start',
                gap: 0.75,
                transition: 'all 0.12s ease',
                '&:hover': isPieceSent ? undefined : { borderColor: '#059669' }
              }}
            >
              <Checkbox
                size="small"
                checked={isPieceSelected || isPieceSent}
                disabled={isPieceSent}
                sx={{ p: 0.25, color: '#94A3B8', '&.Mui-checked': { color: isPieceSent ? '#64748B' : '#059669' } }}
              />
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 0.5, flexWrap: 'wrap' }}>
                  <Typography variant="caption" sx={{ fontWeight: 800, color: '#0F172A', wordBreak: 'break-word' }}>
                    #{serialNo} • {p.productName || `${stone.boxName}.${serialNo}`}
                  </Typography>
                  {isPieceSent ? (
                    <Chip
                      label={`Sent (${sentInfo?.vehicleNumber || `Batch #${sentInfo?.batchNumber}`})`}
                      size="small"
                      sx={{ height: 18, fontSize: '0.64rem', fontWeight: 800, bgcolor: '#DCFCE7', color: '#166534' }}
                    />
                  ) : (
                    <Chip
                      label={`${pieceArea} Sq.Ft`}
                      size="small"
                      sx={{ height: 18, fontSize: '0.65rem', fontWeight: 800, bgcolor: isPieceSelected ? '#D1FAE5' : '#EFF6FF', color: isPieceSelected ? '#065F46' : '#1D4ED8' }}
                    />
                  )}
                </Box>
                {p.size && (
                  <Typography variant="caption" sx={{ display: 'block', color: '#64748B', fontSize: '0.7rem', fontWeight: 600, mt: 0.2 }}>
                    {p.size}
                  </Typography>
                )}
              </Box>
            </Box>
          );
        })}
      </Box>
    </Box>
  );
};

const DispatchWorkspace: React.FC<DispatchWorkspaceProps> = ({
  projectId,
  projectName,
  slab,
  slabs = [],
  productionLogs,
  onRefresh
}) => {
  const navigate = useNavigate();
  const { isMobile, isCompact } = useResponsive();
  const [dispatchBoxes, { isLoading: isDispatching }] = useDispatchBoxesMutation();
  const [deleteProductionLog] = useDeleteProductionLogMutation();
  const { data: projectData } = useGetProjectByIdQuery(projectId, { skip: !projectId });

  // Consolidate pieces from all slabs in the project
  const allPieces = useMemo(() => {
    const combined: any[] = [];
    (slabs || []).forEach((s: any) => {
      if (Array.isArray(s.pieces) && s.pieces.length > 0) {
        s.pieces.forEach((p: any) => combined.push({ ...p, slabId: s.id, slabName: s.name }));
      } else if (s?.id) {
        combined.push({
          id: s.id,
          slabId: s.id,
          slabName: s.name,
          pieceNumber: 1,
          productName: `${s.name}.1`,
          size: s.size,
          status: s.status,
          stage: 'Production'
        });
      }
    });
    if (combined.length > 0) return combined;
    if (slab?.pieces && Array.isArray(slab.pieces) && slab.pieces.length > 0) return slab.pieces;
    if (slab?.id) {
      return [{
        id: slab.id,
        slabId: slab.id,
        slabName: slab.name,
        pieceNumber: 1,
        productName: `${slab.name}.1`,
        size: slab.size,
        status: slab.status,
        stage: 'Production'
      }];
    }
    return [];
  }, [slab, slabs]);

  const sourceSlabs = useMemo(() => {
    return (slabs && slabs.length > 0) ? slabs : (slab ? [slab] : []);
  }, [slab, slabs]);

  const hasPackingStage = useMemo(() => {
    return sourceSlabs.some((s: any) => Array.isArray(s.requiredStages) && s.requiredStages.includes('Packing'));
  }, [sourceSlabs]);

  const hasPolishingStage = useMemo(() => {
    return sourceSlabs.some((s: any) => Array.isArray(s.requiredStages) && s.requiredStages.some((st: string) => st.startsWith('Polishing')));
  }, [sourceSlabs]);

  const polishingDisplayLabel = useMemo(() => {
    return getPolishingLabelForSlabs(sourceSlabs);
  }, [sourceSlabs]);

  // Derive packed boxes from production logs with stage Packing, OR Direct Main Stones when project has no Packing stage
  const { packedBoxes, isDirectDispatchMode } = useMemo(() => {
    if (allPieces.length === 0) return { packedBoxes: [], isDirectDispatchMode: !hasPackingStage };
    const logs = (productionLogs || []).filter((l: any) =>
      (l.stage === 'Packing' || l.stage === 'Packing Work') &&
      (l.approvalStatus === 'approved' || l.approvalStatus === 'completed')
    );

    // Deduplicate logs with exact same pieceIds or same boxCode
    const seenKey = new Set<string>();
    const dedupedLogs: any[] = [];
    for (const l of logs) {
      const pIds = (Array.isArray(l.pieceIds) ? l.pieceIds : []).slice().sort().join(',');
      const code = (l.boxCode || '').trim();
      const key = pIds ? `${code}_${pIds}` : (l.id || `${code}_${l.createdAt}`);
      if (seenKey.has(key)) continue;
      seenKey.add(key);
      dedupedLogs.push(l);
    }

    const validBoxes = dedupedLogs
      .map((l: any, idx: number) => {
        const rawCode = l.boxCode || `Box ${idx + 1}`;
        const parts = rawCode.split('|').map((s: string) => s.trim());
        const bName = parts[0] || `Box ${idx + 1}`;
        const bSize = parts[1] || 'Standard';
        const pIds: string[] = Array.isArray(l.pieceIds) ? l.pieceIds : [];
        const boxPieces = allPieces.filter((p: any) => pIds.includes(p.id));
        if (boxPieces.length === 0) return null;
        const boxArea = boxPieces.reduce((sum: number, p: any) => sum + parsePieceArea(p.size || slab?.size), 0);
        const pieceCount = boxPieces.length;

        return {
          logId: l.id,
          boxNumber: idx + 1,
          boxName: bName,
          boxSize: bSize,
          pieceIds: boxPieces.map((p: any) => p.id),
          pieces: boxPieces,
          pieceCount,
          area: boxArea.toFixed(2),
          isDirectStone: false,
          packedOn: l.createdAt ? new Date(l.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) + ', ' + new Date(l.createdAt).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }) : 'Packed'
        };
      })
      .filter(Boolean);

    if (validBoxes.length > 0) {
      return {
        packedBoxes: validBoxes.map((b: any, i: number) => ({ ...b, boxNumber: i + 1 })),
        isDirectDispatchMode: false
      };
    }

    // Change 3: When project has Production -> Dispatch (no Packing stage, or 0 boxes packed), list Completed Main Stones directly for truck loading
    if (!hasPackingStage || validBoxes.length === 0) {
      const checkPieceStageComplete = (p: any, stagePrefix: string) => {
        const hasPieceLog = p.logs && p.logs.some((l: any) =>
          l.stage?.startsWith(stagePrefix) &&
          (l.status === 'completed' || l.status === 'approved')
        );
        const hasProdLog = (productionLogs || []).some((l: any) =>
          l.approvalStatus === 'approved' &&
          l.stage?.startsWith(stagePrefix) &&
          Array.isArray(l.pieceIds) && l.pieceIds.includes(p.id)
        );
        const isDirectStageDone = (!p.logs || p.logs.length === 0) &&
          p.stage?.startsWith(stagePrefix) &&
          (p.status === 'completed' || p.status === 'approved');
        return Boolean(hasPieceLog || hasProdLog || isDirectStageDone);
      };

      const directStones = sourceSlabs
        .map((s: any, idx: number) => {
          const reqStages = (s.requiredStages || ['Production']).filter((st: string) => st !== 'Polishing');
          const requiresProduction = reqStages.includes('Production') || reqStages.length === 0;
          const requiresPolishing = reqStages.some((st: string) => st.startsWith('Polishing'));
          const requiresBridgeCutting = reqStages.includes('Bridge Cutting');

          const stonePieces = allPieces.filter((p: any) => p.slabId === s.id);
          const readyPieces = stonePieces.filter((p: any) => {
            if (s.status === 'completed' || s.status === 'approved' || p.stage === 'Dispatch') return true;
            const isProdDone = !requiresProduction || checkPieceStageComplete(p, 'Production');
            const isBridgeDone = !requiresBridgeCutting || checkPieceStageComplete(p, 'Bridge Cutting');
            const isPolishDone = !requiresPolishing || checkPieceStageComplete(p, 'Polish');
            return Boolean(isProdDone && isBridgeDone && isPolishDone);
          });

          if (readyPieces.length === 0) return null;
          const sortedReadyPieces = [...readyPieces].sort(
            (a: any, b: any) => (Number(a.pieceNumber) || 0) - (Number(b.pieceNumber) || 0)
          );
          const stoneArea = sortedReadyPieces.reduce((sum: number, p: any) => sum + parsePieceArea(p.size || s.size), 0);
          const cleanSpec = (s.size || 'Standard').split('(')[0].trim();

          return {
            logId: `stone_${s.id}`,
            slabId: s.id,
            boxNumber: idx + 1,
            boxName: s.name || `Stone ${idx + 1}`,
            boxSize: cleanSpec,
            pieceIds: sortedReadyPieces.map((p: any) => p.id),
            pieces: sortedReadyPieces,
            pieceCount: sortedReadyPieces.length,
            area: stoneArea.toFixed(2),
            isDirectStone: true,
            packedOn: 'Ready for Direct Truck Load'
          };
        })
        .filter(Boolean);

      return {
        packedBoxes: directStones.map((b: any, i: number) => ({ ...b, boxNumber: i + 1 })),
        isDirectDispatchMode: true
      };
    }

    return { packedBoxes: [], isDirectDispatchMode: false };
  }, [productionLogs, slab, allPieces, hasPackingStage, sourceSlabs]);

  // Derive all dispatch batches (each represents a vehicle dispatch for existing pieces)
  const dispatchBatches = useMemo(() => {
    if (allPieces.length === 0) return [];
    const logs = (productionLogs || []).filter((l: any) =>
      (l.stage === 'Dispatch' || l.stage === 'Dispatch Work') &&
      (l.approvalStatus === 'approved' || l.approvalStatus === 'completed')
    );

    const validBatches = logs
      .map((l: any, idx: number) => {
        const pIds: string[] = Array.isArray(l.pieceIds) ? l.pieceIds : [];
        const batchPieces = allPieces.filter((p: any) => pIds.includes(p.id));
        if (batchPieces.length === 0) return null;
        const batchArea = batchPieces.reduce((sum: number, p: any) => sum + parsePieceArea(p.size || slab?.size), 0);
        const pieceCount = batchPieces.length;
        const boxCodes: string[] = (l.boxCode || '').split(',').map((s: string) => s.trim()).filter(Boolean);

        const driver = l.vendorName || l.driverName || l.worker?.name || l.remarks?.match(/Driver:\s*([^,\n|]+)/i)?.[1]?.trim() || '-';
        const lr = l.challanNumber || l.remarks?.match(/LR:\s*([^,\n|]+)/i)?.[1]?.trim() || '-';
        const vehicle = l.vehicleNumber || (l.remarks?.match(/Vehicle:\s*([^,\n|]+)/i)?.[1]?.trim()) || 'Manual';

        let dispatchTimeFormatted = '-';
        const dVal = l.startTime || l.createdAt;
        if (dVal) {
          const d = new Date(dVal);
          if (!isNaN(d.getTime())) {
            dispatchTimeFormatted = d.toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' }) + ', ' + d.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' });
          }
        }

        return {
          id: l.id,
          batchNumber: idx + 1,
          vehicleNumber: vehicle,
          driverName: driver,
          lrNumber: lr,
          boxCodes,
          pieceIds: batchPieces.map((p: any) => p.id),
          pieces: batchPieces,
          pieceCount,
          area: batchArea.toFixed(2),
          dispatchTime: dispatchTimeFormatted,
          remarks: l.remarks || '',
          createdAt: l.createdAt
        };
      })
      .filter(Boolean);

    return validBatches.map((b: any, i: number) => ({ ...b, batchNumber: i + 1 }));
  }, [productionLogs, allPieces, slab]);

  const dispatchedPieceBatchMap = useMemo(() => {
    const map = new Map<string, { batchNumber: number; vehicleNumber: string }>();
    dispatchBatches.forEach((batch: any) => {
      (batch.pieceIds || []).forEach((pid: string) => {
        if (!map.has(pid)) {
          map.set(pid, {
            batchNumber: batch.batchNumber,
            vehicleNumber: batch.vehicleNumber || 'Vehicle'
          });
        }
      });
    });
    return map;
  }, [dispatchBatches]);

  // Set of specific packed box logIds / direct stone logIds whose pieces are ALL dispatched
  const dispatchedBoxIds = useMemo(() => {
    const set = new Set<string>();
    packedBoxes.forEach((b: any) => {
      if (b.pieceIds.length > 0 && b.pieceIds.every((pid: string) => dispatchedPieceBatchMap.has(pid))) {
        set.add(b.logId);
      }
    });
    return set;
  }, [packedBoxes, dispatchedPieceBatchMap]);

  // Selected boxes by unique logId (Packed Boxes mode) OR individual internal pieces (Direct Dispatch mode)
  const [selectedBoxIds, setSelectedBoxIds] = useState<string[]>([]);
  const [selectedDirectPieceIds, setSelectedDirectPieceIds] = useState<string[]>([]);
  const [expandedStoneIds, setExpandedStoneIds] = useState<Record<string, boolean>>({});
  const [stoneRangeMap, setStoneRangeMap] = useState<Record<string, { from: string; to: string }>>({});

  const selectedDirectPieceIdSet = useMemo(() => new Set(selectedDirectPieceIds), [selectedDirectPieceIds]);

  // Prune any direct piece IDs that became dispatched
  React.useEffect(() => {
    if (!isDirectDispatchMode) return;
    setSelectedDirectPieceIds((prev) => prev.filter((id) => !dispatchedPieceBatchMap.has(id)));
  }, [isDirectDispatchMode, dispatchedPieceBatchMap]);

  // Auto-select first undispatched box ONLY in Packed mode (or single-piece direct stone); keep multi-piece stones openable for granular pick
  React.useEffect(() => {
    const undispatched = packedBoxes.filter((b: any) => !dispatchedBoxIds.has(b.logId));
    if (isDirectDispatchMode) {
      if (undispatched.length === 1 && (undispatched[0].pieces?.length || 0) > 1) {
        setExpandedStoneIds((prev) =>
          Object.keys(prev).length === 0 ? { [undispatched[0].logId]: true } : prev
        );
      } else if (
        undispatched.length > 0 &&
        selectedDirectPieceIds.length === 0 &&
        undispatched.every((b: any) => (b.pieces?.length || 0) <= 1)
      ) {
        const firstReadyIds = (undispatched[0].pieces || [])
          .filter((p: any) => !dispatchedPieceBatchMap.has(p.id))
          .map((p: any) => p.id);
        if (firstReadyIds.length > 0) {
          setSelectedDirectPieceIds(firstReadyIds);
        }
      }
      return;
    }

    const undispatchedIdSet = new Set(undispatched.map((b: any) => b.logId));
    setSelectedBoxIds((prev) => {
      const stillValid = prev.filter((id) => undispatchedIdSet.has(id));
      if (stillValid.length > 0) return stillValid;
      return undispatched.length > 0 ? [undispatched[0].logId] : [];
    });
  }, [packedBoxes, dispatchedBoxIds, isDirectDispatchMode]);

  // Form State for Vehicle Details
  const [vehicleNumber, setVehicleNumber] = useState('');
  const [driverName, setDriverName] = useState('');
  const [dispatchDate, setDispatchDate] = useState(getLocalDateString);
  const [dispatchTime, setDispatchTime] = useState(getLocalTimeString);
  const [lrNumber, setLrNumber] = useState('');
  const [remarks, setRemarks] = useState('');
  const [toast, setToast] = useState({ open: false, message: '', severity: 'success' as 'success' | 'error' });
  const [viewSlipBatch, setViewSlipBatch] = useState<any>(null);

  // If already dispatched and form is empty, pre-fill with latest dispatch details as reference; if empty, clear
  React.useEffect(() => {
    if (dispatchBatches.length === 0) {
      setVehicleNumber('');
      setDriverName('');
      setLrNumber('');
      setRemarks('');
    } else if (!vehicleNumber) {
      const latest = dispatchBatches[dispatchBatches.length - 1];
      if (latest) {
        setVehicleNumber(latest.vehicleNumber !== '-' ? latest.vehicleNumber : '');
        setDriverName(latest.driverName !== '-' ? latest.driverName : '');
        if (latest.lrNumber && latest.lrNumber !== '-') setLrNumber(latest.lrNumber);
        if (latest.remarks && !latest.remarks.startsWith('Vehicle:')) setRemarks(latest.remarks);
      }
    }
  }, [dispatchBatches.length]);

  // Shared helper returning piece-level readiness & selection metrics for a direct stone or packed box
  const getStoneSelectionState = (b: any) => {
    const pieces: any[] = b.pieces || [];
    const readyPieces = b.isDirectStone
      ? pieces.filter((p: any) => !dispatchedPieceBatchMap.has(p.id))
      : pieces;
    const readyPieceIds = readyPieces.map((p: any) => p.id);
    const dispatchedCount = b.isDirectStone ? pieces.length - readyPieces.length : 0;
    const selectedPiecesInStone = b.isDirectStone
      ? readyPieces.filter((p: any) => selectedDirectPieceIdSet.has(p.id))
      : (selectedBoxIds.includes(b.logId) ? pieces : []);

    const isDispatched = dispatchedBoxIds.has(b.logId) || (b.isDirectStone && readyPieces.length === 0);
    const isPartiallyDispatched = b.isDirectStone && dispatchedCount > 0 && readyPieces.length > 0;
    const isChecked = b.isDirectStone
      ? (!isDispatched && readyPieceIds.length > 0 && selectedPiecesInStone.length === readyPieceIds.length)
      : (!isDispatched && selectedBoxIds.includes(b.logId));
    const isIndeterminate = b.isDirectStone && selectedPiecesInStone.length > 0 && selectedPiecesInStone.length < readyPieceIds.length;

    const readyArea = readyPieces.reduce((sum: number, p: any) => sum + parsePieceArea(p.size || b.boxSize), 0);
    const selectedAreaInStone = selectedPiecesInStone.reduce((sum: number, p: any) => sum + parsePieceArea(p.size || b.boxSize), 0);

    return {
      readyPieces,
      readyPieceIds,
      dispatchedCount,
      selectedPiecesInStone,
      isDispatched,
      isPartiallyDispatched,
      isChecked,
      isIndeterminate,
      readyArea,
      selectedAreaInStone
    };
  };

  // Calculations for selected boxes / pieces
  const selectedBoxes = useMemo(() => {
    if (isDirectDispatchMode) {
      return packedBoxes.filter((b: any) =>
        (b.pieces || []).some((p: any) => !dispatchedPieceBatchMap.has(p.id) && selectedDirectPieceIdSet.has(p.id))
      );
    }
    return packedBoxes.filter((b: any) => !dispatchedBoxIds.has(b.logId) && selectedBoxIds.includes(b.logId));
  }, [packedBoxes, selectedBoxIds, dispatchedBoxIds, isDirectDispatchMode, selectedDirectPieceIdSet, dispatchedPieceBatchMap]);

  const selectedPiecesCount = useMemo(() => {
    if (isDirectDispatchMode) {
      return selectedDirectPieceIds.length;
    }
    return selectedBoxes.reduce((acc: number, b: any) => acc + (b.pieceCount || 0), 0);
  }, [selectedBoxes, isDirectDispatchMode, selectedDirectPieceIds]);

  const selectedArea = useMemo(() => {
    if (isDirectDispatchMode) {
      let sum = 0;
      packedBoxes.forEach((b: any) => {
        (b.pieces || []).forEach((p: any) => {
          if (!dispatchedPieceBatchMap.has(p.id) && selectedDirectPieceIdSet.has(p.id)) {
            sum += parsePieceArea(p.size || b.boxSize);
          }
        });
      });
      return sum.toFixed(2);
    }
    return selectedBoxes.reduce((acc: number, b: any) => acc + parseFloat(b.area || 0), 0).toFixed(2);
  }, [selectedBoxes, isDirectDispatchMode, packedBoxes, selectedDirectPieceIdSet, dispatchedPieceBatchMap]);

  const totalProjectArea = useMemo(() => {
    return allPieces.reduce((sum: number, p: any) => sum + parsePieceArea(p.size || slab?.size), 0).toFixed(2);
  }, [allPieces, slab]);

  // Summary Metrics
  const totalBoxesCount = packedBoxes.length;
  const totalDispatchedBoxesCount = packedBoxes.filter((b: any) => dispatchedBoxIds.has(b.logId)).length;
  const isFullyDispatched = totalBoxesCount > 0 && totalDispatchedBoxesCount >= totalBoxesCount;
  const isPartiallyDispatched = totalDispatchedBoxesCount > 0 && totalDispatchedBoxesCount < totalBoxesCount;

  const undispatchedBoxes = useMemo(() => {
    return packedBoxes.filter((b: any) => !dispatchedBoxIds.has(b.logId));
  }, [packedBoxes, dispatchedBoxIds]);

  const totalReadyDirectPieceIds = useMemo(() => {
    if (!isDirectDispatchMode) return [] as string[];
    return packedBoxes.flatMap((b: any) =>
      (b.pieces || []).filter((p: any) => !dispatchedPieceBatchMap.has(p.id)).map((p: any) => p.id)
    );
  }, [isDirectDispatchMode, packedBoxes, dispatchedPieceBatchMap]);

  const isAllUndispatchedSelected = isDirectDispatchMode
    ? totalReadyDirectPieceIds.length > 0 && selectedDirectPieceIds.length === totalReadyDirectPieceIds.length
    : undispatchedBoxes.length > 0 && selectedBoxes.length === undispatchedBoxes.length;

  const isSomeUndispatchedSelected = isDirectDispatchMode
    ? selectedDirectPieceIds.length > 0 && selectedDirectPieceIds.length < totalReadyDirectPieceIds.length
    : selectedBoxes.length > 0 && selectedBoxes.length < undispatchedBoxes.length;

  const handleToggleSelectAll = () => {
    if (isDirectDispatchMode) {
      setSelectedDirectPieceIds(isAllUndispatchedSelected ? [] : totalReadyDirectPieceIds);
      return;
    }
    if (isAllUndispatchedSelected) {
      setSelectedBoxIds([]);
    } else {
      setSelectedBoxIds(undispatchedBoxes.map((b: any) => b.logId));
    }
  };

  // Toggle whole stone (Direct Mode outer checkbox) or whole box (Packing Mode) by unique logId
  const handleToggleBox = (logId: string) => {
    if (isDirectDispatchMode) {
      const stone = packedBoxes.find((b: any) => b.logId === logId);
      if (!stone) return;
      const readyIds = (stone.pieces || [])
        .filter((p: any) => !dispatchedPieceBatchMap.has(p.id))
        .map((p: any) => p.id);
      if (readyIds.length === 0) return;

      const allStoneSelected = readyIds.every((id: string) => selectedDirectPieceIdSet.has(id));
      const readySet = new Set(readyIds);
      setSelectedDirectPieceIds((prev) =>
        allStoneSelected
          ? prev.filter((id) => !readySet.has(id))
          : Array.from(new Set([...prev, ...readyIds]))
      );
      return;
    }

    if (dispatchedBoxIds.has(logId)) return; // Already dispatched, cannot toggle
    setSelectedBoxIds(prev =>
      prev.includes(logId) ? prev.filter(id => id !== logId) : [...prev, logId]
    );
  };

  const handleToggleDirectPiece = (pieceId: string) => {
    if (dispatchedPieceBatchMap.has(pieceId)) return;
    setSelectedDirectPieceIds((prev) =>
      prev.includes(pieceId) ? prev.filter((id) => id !== pieceId) : [...prev, pieceId]
    );
  };

  const handleToggleStoneExpand = (stoneLogId: string) => {
    setExpandedStoneIds((prev) => ({ ...prev, [stoneLogId]: !prev[stoneLogId] }));
  };

  const handleStoneRangeChange = (stoneLogId: string, field: 'from' | 'to', value: string) => {
    setStoneRangeMap((prev) => ({
      ...prev,
      [stoneLogId]: { ...(prev[stoneLogId] || { from: '', to: '' }), [field]: value }
    }));
  };

  const handleApplyStoneRange = (stone: any) => {
    const pieces: any[] = stone.pieces || [];
    if (pieces.length === 0) return;
    const range = stoneRangeMap[stone.logId] || { from: '', to: '' };
    const rawFrom = parseInt(range.from, 10);
    const rawTo = parseInt(range.to, 10);
    if (isNaN(rawFrom) && isNaN(rawTo)) {
      setToast({ open: true, message: 'Enter range numbers (e.g. 1 to 15)', severity: 'error' });
      return;
    }
    const maxPos = pieces.length;
    const bFrom = isNaN(rawFrom) ? 1 : Math.max(1, Math.min(maxPos, rawFrom));
    const bTo = isNaN(rawTo) ? maxPos : Math.max(1, Math.min(maxPos, rawTo));
    const start = Math.min(bFrom, bTo);
    const end = Math.max(bFrom, bTo);

    const eligibleIds: string[] = [];
    for (let i = start - 1; i < end; i++) {
      const p = pieces[i];
      if (p && !dispatchedPieceBatchMap.has(p.id)) {
        eligibleIds.push(p.id);
      }
    }
    if (eligibleIds.length === 0) {
      setToast({ open: true, message: `All pieces in #${start}–#${end} are already dispatched.`, severity: 'error' });
      return;
    }
    setSelectedDirectPieceIds((prev) => Array.from(new Set([...prev, ...eligibleIds])));
    setToast({ open: true, message: `Selected ${eligibleIds.length} piece(s) from #${start} to #${end}`, severity: 'success' });
  };

  const handleSelectAllReadyInStone = (stone: any) => {
    const readyIds = (stone.pieces || [])
      .filter((p: any) => !dispatchedPieceBatchMap.has(p.id))
      .map((p: any) => p.id);
    setSelectedDirectPieceIds((prev) => Array.from(new Set([...prev, ...readyIds])));
  };

  const handleClearStoneSelection = (stone: any) => {
    const stonePieceSet = new Set((stone.pieces || []).map((p: any) => p.id));
    setSelectedDirectPieceIds((prev) => prev.filter((id) => !stonePieceSet.has(id)));
  };

  const handleAddAnotherVehicle = () => {
    setVehicleNumber('');
    setDriverName('');
    setLrNumber('');
    setRemarks('');
    if (isDirectDispatchMode) {
      setSelectedDirectPieceIds([]);
      setToast({ open: true, message: 'Ready for next vehicle. Pick main stones or internal pieces to dispatch.', severity: 'success' });
      return;
    }
    setSelectedBoxIds(undispatchedBoxes.length > 0 ? [undispatchedBoxes[0].logId] : []);
    setToast({ open: true, message: 'Ready to add next vehicle details. Select boxes to assign.', severity: 'success' });
  };

  // Submit Complete Vehicle Dispatch
  const handleCompleteDispatch = async () => {
    if (!vehicleNumber.trim()) {
      setToast({ open: true, message: 'Please enter a valid Vehicle Number', severity: 'error' });
      return;
    }

    if (isDirectDispatchMode) {
      if (selectedDirectPieceIds.length === 0) {
        setToast({ open: true, message: 'Please select at least 1 main stone or internal piece to dispatch', severity: 'error' });
        return;
      }

      const directBoxLabels = selectedBoxes.map((stone: any) => {
        const allStonePieces = stone.pieces || [];
        const pickedInStone = allStonePieces.filter((p: any) => selectedDirectPieceIdSet.has(p.id));
        if (pickedInStone.length === allStonePieces.length) {
          return stone.boxName;
        }
        return `${stone.boxName} (${pickedInStone.length}/${allStonePieces.length} Pcs)`;
      });

      try {
        await dispatchBoxes({
          projectId,
          slabId: slab?.id,
          boxCodes: directBoxLabels,
          pieceIds: selectedDirectPieceIds,
          vehicleNumber: vehicleNumber.trim(),
          driverName: driverName.trim() || undefined,
          dispatchDate: `${dispatchDate} ${dispatchTime}`,
          lrNumber: lrNumber.trim() || undefined,
          remarks: remarks.trim() || undefined
        }).unwrap();

        onRefresh();
        setSelectedDirectPieceIds([]);
        setToast({ open: true, message: `Vehicle ${vehicleNumber} dispatched with ${selectedDirectPieceIds.length} piece(s)!`, severity: 'success' });
      } catch (err: any) {
        setToast({ open: true, message: err?.data?.message || 'Error submitting dispatch', severity: 'error' });
      }
      return;
    }

    if (selectedBoxes.length === 0) {
      setToast({ open: true, message: 'Please select at least 1 box to dispatch for this vehicle', severity: 'error' });
      return;
    }

    const allPieceIds = selectedBoxes.flatMap((b: any) => b.pieceIds);

    try {
      await dispatchBoxes({
        projectId,
        slabId: slab?.id,
        boxCodes: selectedBoxes.map((b: any) => b.boxName),
        pieceIds: allPieceIds,
        vehicleNumber: vehicleNumber.trim(),
        driverName: driverName.trim() || undefined,
        dispatchDate: `${dispatchDate} ${dispatchTime}`,
        lrNumber: lrNumber.trim() || undefined,
        remarks: remarks.trim() || undefined
      }).unwrap();

      onRefresh();
      setSelectedBoxIds([]);
      setToast({ open: true, message: `Vehicle ${vehicleNumber} dispatched with ${selectedBoxes.length} box(es)!`, severity: 'success' });
    } catch (err: any) {
      setToast({ open: true, message: err?.data?.message || 'Error submitting dispatch', severity: 'error' });
    }
  };

  // Delete / Revert a dispatch batch
  const handleDeleteBatch = async (batchId: string, vehicleNo: string) => {
    if (!window.confirm(`Are you sure you want to revert dispatch for vehicle ${vehicleNo}? Boxes will become unpacked/ready to dispatch again.`)) return;
    try {
      await deleteProductionLog(batchId).unwrap();
      onRefresh();
      setToast({ open: true, message: `Dispatch batch for ${vehicleNo} reverted successfully`, severity: 'success' });
    } catch (err: any) {
      setToast({ open: true, message: err?.data?.message || 'Error reverting dispatch', severity: 'error' });
    }
  };

  const allDispatchedVehicles = Array.from(new Set(dispatchBatches.map((b: any) => b.vehicleNumber).filter(Boolean)));

  return (
    <Box sx={{ width: '100%', maxWidth: '100%', mx: 'auto', pb: 6, boxSizing: 'border-box' }}>
      {/* Toast Notification */}
      <Snackbar
        open={toast.open}
        autoHideDuration={3500}
        onClose={() => setToast(prev => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Alert severity={toast.severity} onClose={() => setToast(prev => ({ ...prev, open: false }))} sx={{ fontWeight: 700 }}>
          {toast.message}
        </Alert>
      </Snackbar>

      {/* HEADER & NAVIGATION BREADCRUMBS */}
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 2.5, gap: 1.5 }}>
        <IconButton 
          onClick={() => navigate(`/projects/${projectId}`)} 
          size="small"
          sx={{ 
            bgcolor: '#FFFFFF', 
            border: '1px solid #E2E8F0',
            boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
            '&:hover': { bgcolor: '#F8FAFC' }
          }}
        >
          <ArrowBackRoundedIcon fontSize="small" />
        </IconButton>
        <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 1, fontSize: '0.85rem', fontWeight: 600, color: '#64748B', minWidth: 0 }}>
          <Typography 
            component="span" 
            onClick={() => navigate('/projects')}
            sx={{ cursor: 'pointer', '&:hover': { color: '#0F172A', textDecoration: 'underline' } }}
          >
            Projects
          </Typography>
          <Typography component="span" sx={{ color: '#CBD5E1' }}>/</Typography>
          <Typography 
            component="span" 
            onClick={() => navigate(`/projects/${projectId}`)}
            sx={{ cursor: 'pointer', '&:hover': { color: '#0F172A', textDecoration: 'underline' } }}
          >
            {projectName || 'Project'}
          </Typography>
          <Typography component="span" sx={{ color: '#CBD5E1' }}>/</Typography>
          <Typography component="span" sx={{ color: '#0F172A', fontWeight: 700 }}>
            {slab?.name || 'Dispatch'}
          </Typography>
        </Box>
      </Box>

      {/* 1. TOP HEADER & METRICS (Change 8: Cleaned up extra info) */}
      <Paper elevation={0} sx={{ p: { xs: 2, sm: 3 }, mb: 3, borderRadius: 4, border: '1.5px solid #E2E8F0', bgcolor: '#FFFFFF' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2, mb: 2.5 }}>
          <Box sx={{ minWidth: 0 }}>
            <Typography variant="h5" sx={{ fontWeight: 900, color: '#0F172A', letterSpacing: '-0.3px', fontSize: { xs: '1.25rem', sm: '1.5rem' }, wordBreak: 'break-word' }}>
              Dispatch - {slab?.name || projectName}
            </Typography>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, bgcolor: '#FFFDF5', border: '1px solid #FDE68A', px: 2, py: 1, borderRadius: 2.5 }}>
              {isDirectDispatchMode ? (
                <LayersRoundedIcon sx={{ color: '#D97706', fontSize: 24 }} />
              ) : (
                <Inventory2RoundedIcon sx={{ color: '#D97706', fontSize: 24 }} />
              )}
              <Box>
                <Typography variant="h6" sx={{ fontWeight: 900, color: '#B45309', lineHeight: 1 }}>{totalBoxesCount}</Typography>
                <Typography variant="caption" sx={{ fontWeight: 700, color: '#D97706', textTransform: 'uppercase', fontSize: '0.65rem' }}>
                  {isDirectDispatchMode ? 'Main Stones' : 'Total Boxes'}
                </Typography>
              </Box>
            </Box>

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, bgcolor: '#F0F9FF', border: '1px solid #BAE6FD', px: 2, py: 1, borderRadius: 2.5 }}>
              <CheckCircleRoundedIcon sx={{ color: '#0284C7', fontSize: 24 }} />
              <Box>
                <Typography variant="h6" sx={{ fontWeight: 900, color: '#0369A1', lineHeight: 1 }}>{allPieces.length}</Typography>
                <Typography variant="caption" sx={{ fontWeight: 700, color: '#0284C7', textTransform: 'uppercase', fontSize: '0.65rem' }}>Total Pieces</Typography>
              </Box>
            </Box>
          </Box>
        </Box>

        {/* Workflow Stepper / Process Bar */}
        <Divider sx={{ mb: 2.5, borderColor: '#F1F5F9' }} />
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: { xs: 1, sm: 2.5 }, flexWrap: 'wrap' }}>
          {/* Step 1: Production */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <CheckCircleRoundedIcon sx={{ color: '#16A34A', fontSize: 20 }} />
            <Typography variant="body2" sx={{ fontWeight: 800, color: '#166534', fontSize: '0.85rem' }}>Production</Typography>
          </Box>
          <Box sx={{ width: { xs: 14, sm: 40 }, height: 2, bgcolor: '#86EFAC' }} />

          {/* Step 2: Polishing (only if required) */}
          {hasPolishingStage && (
            <>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <CheckCircleRoundedIcon sx={{ color: '#16A34A', fontSize: 20 }} />
                <Typography variant="body2" sx={{ fontWeight: 800, color: '#166534', fontSize: '0.85rem' }}>{polishingDisplayLabel}</Typography>
              </Box>
              <Box sx={{ width: { xs: 14, sm: 40 }, height: 2, bgcolor: '#86EFAC' }} />
            </>
          )}

          {/* Step 3: Packing (only if required) */}
          {!isDirectDispatchMode && (
            <>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <CheckCircleRoundedIcon sx={{ color: '#16A34A', fontSize: 20 }} />
                <Typography variant="body2" sx={{ fontWeight: 800, color: '#166534', fontSize: '0.85rem' }}>Packing</Typography>
              </Box>
              <Box sx={{ width: { xs: 14, sm: 40 }, height: 2, bgcolor: '#86EFAC' }} />
            </>
          )}

          {/* Final Step: Dispatch (Active) */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Box sx={{ width: 22, height: 22, borderRadius: '50%', bgcolor: '#059669', color: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: '0.75rem' }}>
              {isDirectDispatchMode ? (hasPolishingStage ? 3 : 2) : 4}
            </Box>
            <Typography variant="body2" sx={{ fontWeight: 900, color: '#0F172A', fontSize: '0.85rem' }}>
              {isDirectDispatchMode ? 'Direct Truck Dispatch' : 'Dispatch'}
            </Typography>
          </Box>
        </Box>
      </Paper>

      {/* 2. MAIN 2-COLUMN VIEW (Packed Boxes / Direct Stones Table + Dispatch Vehicle Details) */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: '1fr 1fr' }, gap: 2.5, mb: 3, width: '100%', minWidth: 0 }}>
        {/* LEFT COLUMN: PACKED BOXES OR DIRECT STONES TABLE */}
        <Box sx={{ minWidth: 0 }}>
          <Paper elevation={0} sx={{ p: { xs: 2, sm: 2.5 }, borderRadius: 3.5, border: '1.5px solid #E2E8F0', bgcolor: '#FFFFFF', minHeight: 460 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1.25, mb: 2, flexWrap: 'wrap' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
                {isDirectDispatchMode ? (
                  <LayersRoundedIcon sx={{ color: '#059669', fontSize: 22 }} />
                ) : (
                  <Inventory2RoundedIcon sx={{ color: '#0284C7', fontSize: 22 }} />
                )}
                <Typography variant="subtitle1" sx={{ fontWeight: 800, color: '#0F172A' }}>
                  {isDirectDispatchMode
                    ? `Main Stones for Direct Dispatch (${packedBoxes.length})`
                    : `Packed Boxes (${packedBoxes.length})`}
                </Typography>
              </Box>
              {isDirectDispatchMode && (
                <Chip
                  label="Direct Truck Load (No Box Packing)"
                  size="small"
                  sx={{ bgcolor: '#ECFDF5', color: '#059669', fontWeight: 800, fontSize: '0.7rem', border: '1px solid #A7F3D0' }}
                />
              )}
            </Box>

            {isCompact ? (
              <Box>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', px: 1.5, py: 0.75, mb: 1.25, bgcolor: '#F8FAFC', borderRadius: 2, border: '1px solid #E2E8F0' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Checkbox
                      size="small"
                      checked={isAllUndispatchedSelected}
                      indeterminate={isSomeUndispatchedSelected}
                      onChange={handleToggleSelectAll}
                      disabled={isDirectDispatchMode ? totalReadyDirectPieceIds.length === 0 : undispatchedBoxes.length === 0}
                      sx={{ p: 0.5, color: '#CBD5E1', '&.Mui-checked': { color: '#059669' }, '&.MuiCheckbox-indeterminate': { color: '#059669' } }}
                    />
                    <Typography variant="caption" sx={{ fontWeight: 800, color: '#475569', textTransform: 'uppercase' }}>
                      {isDirectDispatchMode
                        ? `Select All Ready (${totalReadyDirectPieceIds.length} Pcs)`
                        : `Select All Ready (${undispatchedBoxes.length})`}
                    </Typography>
                  </Box>
                </Box>

                {packedBoxes.length === 0 ? (
                  <Paper elevation={0} sx={{ p: 4, textAlign: 'center', color: '#94A3B8', borderRadius: 2.5, border: '1px solid #E2E8F0' }}>
                    {isDirectDispatchMode
                      ? 'No completed main stones found yet. Complete Production first to load directly into the truck.'
                      : 'No packed boxes found. Please pack pieces first in the Packing Workspace.'}
                  </Paper>
                ) : (
                  <Stack spacing={1.25}>
                    {packedBoxes.map((b: any) => {
                      const st = getStoneSelectionState(b);
                      const isExpanded = Boolean(expandedStoneIds[b.logId]);
                      const displayPiecesText = b.isDirectStone && st.dispatchedCount > 0
                        ? `${st.readyPieces.length} Ready / ${b.pieceCount} Total`
                        : `${b.pieceCount} ${b.pieceCount === 1 ? 'Piece' : 'Pieces'}`;
                      const displayAreaText = st.selectedPiecesInStone.length > 0 && st.selectedPiecesInStone.length < st.readyPieces.length
                        ? `${st.selectedAreaInStone.toFixed(2)} Sel / ${st.readyArea.toFixed(2)}`
                        : (b.isDirectStone ? st.readyArea.toFixed(2) : b.area);

                      return (
                        <Card
                          key={b.logId}
                          elevation={0}
                          sx={{
                            borderRadius: 2.5,
                            border: '1.5px solid',
                            borderColor: (st.isChecked || st.isIndeterminate) ? '#059669' : '#E2E8F0',
                            bgcolor: (st.isChecked || st.isIndeterminate) ? '#F0FDF4' : (st.isDispatched ? '#F8FAFC' : '#FFFFFF'),
                            opacity: st.isDispatched ? 0.85 : 1,
                            overflow: 'hidden'
                          }}
                        >
                          <Box
                            onClick={() => handleToggleBox(b.logId)}
                            sx={{ p: 1.5, cursor: st.isDispatched ? 'default' : 'pointer' }}
                          >
                            <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 1 }}>
                              <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1, flex: 1, minWidth: 0 }}>
                                <Checkbox
                                  size="small"
                                  checked={st.isChecked}
                                  indeterminate={st.isIndeterminate}
                                  disabled={st.isDispatched}
                                  sx={{ p: 0.25, color: '#CBD5E1', '&.Mui-checked': { color: '#059669' }, '&.MuiCheckbox-indeterminate': { color: '#059669' } }}
                                />
                                <Box sx={{ flex: 1, minWidth: 0 }}>
                                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, flexWrap: 'wrap' }}>
                                    {b.isDirectStone ? (
                                      <LayersRoundedIcon sx={{ color: st.isDispatched ? '#059669' : '#0284C7', fontSize: 18 }} />
                                    ) : (
                                      <Inventory2RoundedIcon sx={{ color: st.isDispatched ? '#059669' : '#0284C7', fontSize: 18 }} />
                                    )}
                                    <Typography variant="body2" sx={{ fontWeight: 800, color: '#0F172A', wordBreak: 'break-word' }}>
                                      {b.boxName}
                                    </Typography>
                                  </Box>
                                  <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 0.75, mt: 0.75 }}>
                                    <Chip label={b.boxSize || 'Standard'} size="small" sx={{ bgcolor: '#F1F5F9', color: '#475569', fontWeight: 700, fontSize: '0.7rem', height: 20 }} />
                                    <Typography variant="caption" sx={{ fontWeight: 700, color: '#334155' }}>
                                      {displayPiecesText} • {displayAreaText} Sq.Ft
                                    </Typography>
                                  </Box>
                                </Box>
                              </Box>
                              {st.isDispatched ? (
                                <Chip label="Dispatched" size="small" sx={{ bgcolor: '#DCFCE7', color: '#166534', fontWeight: 800, fontSize: '0.7rem', flexShrink: 0 }} />
                              ) : st.isPartiallyDispatched ? (
                                <Chip label={`Partial (${st.dispatchedCount}/${b.pieceCount})`} size="small" sx={{ bgcolor: '#FEF3C7', color: '#B45309', fontWeight: 800, fontSize: '0.7rem', flexShrink: 0 }} />
                              ) : (
                                <Chip
                                  label={b.isDirectStone ? 'Ready for Truck' : 'Packed'}
                                  size="small"
                                  sx={{ bgcolor: '#ECFDF5', color: '#059669', fontWeight: 800, fontSize: '0.7rem', flexShrink: 0 }}
                                />
                              )}
                            </Box>

                            {b.isDirectStone && (b.pieces?.length || 0) > 0 && (
                              <Box sx={{ mt: 1, pl: 4, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 0.75 }}>
                                <Button
                                  size="small"
                                  variant="outlined"
                                  endIcon={isExpanded ? <KeyboardArrowUpRoundedIcon fontSize="small" /> : <KeyboardArrowDownRoundedIcon fontSize="small" />}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleToggleStoneExpand(b.logId);
                                  }}
                                  sx={{ textTransform: 'none', fontWeight: 800, fontSize: '0.74rem', borderRadius: 2, minHeight: 30, py: 0.25, borderColor: '#BAE6FD', color: '#0284C7', bgcolor: '#FFFFFF' }}
                                >
                                  {isExpanded
                                    ? 'Hide Internal Pieces'
                                    : `Pick Internal Pieces (${st.selectedPiecesInStone.length}/${st.readyPieces.length})`}
                                </Button>
                              </Box>
                            )}
                          </Box>

                          {b.isDirectStone && (
                            <Collapse in={isExpanded} timeout="auto" unmountOnExit>
                              <DirectStonePiecePicker
                                stone={b}
                                selectedPieceIdSet={selectedDirectPieceIdSet}
                                dispatchedPieceBatchMap={dispatchedPieceBatchMap}
                                rangeState={stoneRangeMap[b.logId] || { from: '', to: '' }}
                                onRangeChange={(field, val) => handleStoneRangeChange(b.logId, field, val)}
                                onApplyRange={() => handleApplyStoneRange(b)}
                                onTogglePiece={handleToggleDirectPiece}
                                onSelectAllReadyInStone={() => handleSelectAllReadyInStone(b)}
                                onClearStoneSelection={() => handleClearStoneSelection(b)}
                              />
                            </Collapse>
                          )}
                        </Card>
                      );
                    })}
                  </Stack>
                )}
              </Box>
            ) : (
            <TableContainer sx={{ border: '1px solid #E2E8F0', borderRadius: 2.5, overflowX: 'auto' }}>
              <Table size="small" sx={{ minWidth: 640 }}>
                <TableHead sx={{ bgcolor: '#F8FAFC' }}>
                  <TableRow>
                    <TableCell padding="checkbox" sx={{ pl: 2, py: 1.5 }}>
                      <Checkbox
                        size="small"
                        checked={isAllUndispatchedSelected}
                        indeterminate={isSomeUndispatchedSelected}
                        onChange={handleToggleSelectAll}
                        disabled={isDirectDispatchMode ? totalReadyDirectPieceIds.length === 0 : undispatchedBoxes.length === 0}
                        sx={{ color: '#CBD5E1', '&.Mui-checked': { color: '#059669' }, '&.MuiCheckbox-indeterminate': { color: '#059669' } }}
                      />
                    </TableCell>
                    <TableCell sx={{ fontWeight: 800, color: '#475569', fontSize: '0.75rem', textTransform: 'uppercase', py: 1.5 }}>
                      {isDirectDispatchMode ? 'Main Stone Name' : 'Box No.'}
                    </TableCell>
                    <TableCell sx={{ fontWeight: 800, color: '#475569', fontSize: '0.75rem', textTransform: 'uppercase', py: 1.5 }}>
                      {isDirectDispatchMode ? 'Stone Spec (L × W)' : 'Box Size (L × B × H)'}
                    </TableCell>
                    <TableCell sx={{ fontWeight: 800, color: '#475569', fontSize: '0.75rem', textTransform: 'uppercase', py: 1.5 }}>
                      Pieces (Qty)
                    </TableCell>
                    <TableCell sx={{ fontWeight: 800, color: '#475569', fontSize: '0.75rem', textTransform: 'uppercase', py: 1.5 }}>
                      Area (Sq.Ft)
                    </TableCell>
                    <TableCell sx={{ fontWeight: 800, color: '#475569', fontSize: '0.75rem', textTransform: 'uppercase', py: 1.5 }}>
                      Status
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {packedBoxes.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} align="center" sx={{ py: 6, color: '#94A3B8' }}>
                        {isDirectDispatchMode
                          ? 'No completed main stones found yet. Complete Production first to load directly into the truck.'
                          : 'No packed boxes found. Please pack pieces first in the Packing Workspace.'}
                      </TableCell>
                    </TableRow>
                  ) : (
                    packedBoxes.map((b: any) => {
                      const st = getStoneSelectionState(b);
                      const isExpanded = Boolean(expandedStoneIds[b.logId]);

                      return (
                        <React.Fragment key={b.logId}>
                          <TableRow
                            hover={!st.isDispatched}
                            onClick={() => handleToggleBox(b.logId)}
                            sx={{
                              cursor: st.isDispatched ? 'default' : 'pointer',
                              bgcolor: (st.isChecked || st.isIndeterminate) ? '#F0FDF4' : (st.isDispatched ? '#F8FAFC' : '#FFFFFF'),
                              opacity: st.isDispatched ? 0.85 : 1,
                              transition: 'background-color 0.15s ease'
                            }}
                          >
                            <TableCell padding="checkbox" sx={{ pl: 2, py: 1.5 }}>
                              <Checkbox
                                size="small"
                                checked={st.isChecked}
                                indeterminate={st.isIndeterminate}
                                disabled={st.isDispatched}
                                sx={{ color: '#CBD5E1', '&.Mui-checked': { color: '#059669' }, '&.MuiCheckbox-indeterminate': { color: '#059669' } }}
                              />
                            </TableCell>
                            <TableCell sx={{ py: 1.5 }}>
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                {b.isDirectStone ? (
                                  <LayersRoundedIcon sx={{ color: st.isDispatched ? '#059669' : '#0284C7', fontSize: 18 }} />
                                ) : (
                                  <Inventory2RoundedIcon sx={{ color: st.isDispatched ? '#059669' : '#0284C7', fontSize: 18 }} />
                                )}
                                <Box>
                                  <Typography variant="body2" sx={{ fontWeight: 800, color: '#0F172A', fontSize: '0.85rem' }}>
                                    {b.boxName}
                                  </Typography>
                                  {b.isDirectStone && (b.pieces?.length || 0) > 0 && (
                                    <Button
                                      size="small"
                                      variant="text"
                                      endIcon={isExpanded ? <KeyboardArrowUpRoundedIcon sx={{ fontSize: 16 }} /> : <KeyboardArrowDownRoundedIcon sx={{ fontSize: 16 }} />}
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleToggleStoneExpand(b.logId);
                                      }}
                                      sx={{ p: 0, mt: 0.25, minWidth: 0, fontWeight: 800, fontSize: '0.72rem', textTransform: 'none', color: '#0284C7' }}
                                    >
                                      {isExpanded
                                        ? 'Hide Pieces'
                                        : `Pick Internal Pieces (${st.selectedPiecesInStone.length}/${st.readyPieces.length})`}
                                    </Button>
                                  )}
                                </Box>
                              </Box>
                            </TableCell>
                            <TableCell sx={{ py: 1.5 }}>
                              <Chip 
                                label={b.boxSize || 'Standard'} 
                                size="small" 
                                sx={{ bgcolor: '#F1F5F9', color: '#475569', fontWeight: 700, fontSize: '0.72rem' }} 
                              />
                            </TableCell>
                            <TableCell sx={{ py: 1.5 }}>
                              <Typography variant="body2" sx={{ fontWeight: 700, color: '#334155', fontSize: '0.82rem' }}>
                                {b.isDirectStone && st.dispatchedCount > 0
                                  ? `${st.readyPieces.length} Ready / ${b.pieceCount} Pcs`
                                  : `${b.pieceCount} ${b.pieceCount === 1 ? 'Piece' : 'Pieces'}`}
                              </Typography>
                              {st.selectedPiecesInStone.length > 0 && st.selectedPiecesInStone.length < st.readyPieces.length && (
                                <Typography variant="caption" sx={{ display: 'block', color: '#059669', fontWeight: 800 }}>
                                  {st.selectedPiecesInStone.length} Selected
                                </Typography>
                              )}
                            </TableCell>
                            <TableCell sx={{ py: 1.5 }}>
                              <Typography variant="body2" sx={{ fontWeight: 800, color: '#0F172A', fontSize: '0.82rem' }}>
                                {st.selectedPiecesInStone.length > 0 && st.selectedPiecesInStone.length < st.readyPieces.length
                                  ? st.selectedAreaInStone.toFixed(2)
                                  : (b.isDirectStone ? st.readyArea.toFixed(2) : b.area)}
                              </Typography>
                              {st.selectedPiecesInStone.length > 0 && st.selectedPiecesInStone.length < st.readyPieces.length && (
                                <Typography variant="caption" sx={{ display: 'block', color: '#64748B', fontWeight: 600 }}>
                                  of {st.readyArea.toFixed(2)}
                                </Typography>
                              )}
                            </TableCell>
                            <TableCell sx={{ py: 1.5 }}>
                              {st.isDispatched ? (
                                <Chip label="Dispatched" size="small" sx={{ bgcolor: '#DCFCE7', color: '#166534', fontWeight: 800, fontSize: '0.7rem' }} />
                              ) : st.isPartiallyDispatched ? (
                                <Chip label={`Partial (${st.dispatchedCount}/${b.pieceCount} Sent)`} size="small" sx={{ bgcolor: '#FEF3C7', color: '#B45309', fontWeight: 800, fontSize: '0.7rem' }} />
                              ) : (
                                <Chip
                                  label={b.isDirectStone ? 'Ready for Truck' : 'Packed'}
                                  size="small"
                                  sx={{ bgcolor: '#ECFDF5', color: '#059669', fontWeight: 800, fontSize: '0.7rem' }}
                                />
                              )}
                            </TableCell>
                          </TableRow>
                          {b.isDirectStone && (
                            <TableRow>
                              <TableCell colSpan={6} sx={{ p: 0, borderBottom: isExpanded ? '1px solid #CBD5E1' : 'none' }}>
                                <Collapse in={isExpanded} timeout="auto" unmountOnExit>
                                  <DirectStonePiecePicker
                                    stone={b}
                                    selectedPieceIdSet={selectedDirectPieceIdSet}
                                    dispatchedPieceBatchMap={dispatchedPieceBatchMap}
                                    rangeState={stoneRangeMap[b.logId] || { from: '', to: '' }}
                                    onRangeChange={(field, val) => handleStoneRangeChange(b.logId, field, val)}
                                    onApplyRange={() => handleApplyStoneRange(b)}
                                    onTogglePiece={handleToggleDirectPiece}
                                    onSelectAllReadyInStone={() => handleSelectAllReadyInStone(b)}
                                    onClearStoneSelection={() => handleClearStoneSelection(b)}
                                  />
                                </Collapse>
                              </TableCell>
                            </TableRow>
                          )}
                        </React.Fragment>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </TableContainer>
            )}
          </Paper>
        </Box>

        {/* RIGHT COLUMN: DISPATCH VEHICLE DETAILS FORM */}
        <Box sx={{ minWidth: 0 }}>
          <Paper elevation={0} sx={{ p: { xs: 2, sm: 2.5 }, borderRadius: 3.5, border: '1.5px solid #E2E8F0', bgcolor: '#FFFFFF', minHeight: 460 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1, mb: 2.5 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
                <LocalShippingRoundedIcon sx={{ color: '#059669', fontSize: 24 }} />
                <Typography variant="subtitle1" sx={{ fontWeight: 800, color: '#0F172A' }}>
                  Dispatch Vehicle Details
                </Typography>
              </Box>
              {dispatchBatches.length > 0 && (
                <Chip label={`${dispatchBatches.length} Batch(es) Dispatched`} size="small" sx={{ bgcolor: '#DCFCE7', color: '#166534', fontWeight: 800 }} />
              )}
            </Box>

            <Grid container spacing={2}>
              {/* Vehicle Number */}
              <Grid size={{ xs: 12, sm: 6 }}>
                <Typography variant="caption" sx={{ fontWeight: 800, color: '#475569', mb: 0.5, display: 'block' }}>
                  Vehicle Number *
                </Typography>
                <TextField
                  fullWidth
                  size="small"
                  placeholder="e.g. RJ28TA9822"
                  autoComplete="off"
                  value={vehicleNumber}
                  onChange={(e) => setVehicleNumber(e.target.value)}
                  slotProps={{
                    input: {
                      startAdornment: (
                        <InputAdornment position="start">
                          <DirectionsCarRoundedIcon sx={{ color: '#64748B', fontSize: 18 }} />
                        </InputAdornment>
                      ),
                      sx: { borderRadius: 2, bgcolor: '#F8FAFC' }
                    }
                  }}
                />
              </Grid>

              {/* Driver Name */}
              <Grid size={{ xs: 12, sm: 6 }}>
                <Typography variant="caption" sx={{ fontWeight: 800, color: '#475569', mb: 0.5, display: 'block' }}>
                  Driver Name *
                </Typography>
                <TextField
                  fullWidth
                  size="small"
                  placeholder="e.g. Ramesh Sharma"
                  autoComplete="off"
                  value={driverName}
                  onChange={(e) => setDriverName(e.target.value)}
                  slotProps={{
                    input: {
                      startAdornment: (
                        <InputAdornment position="start">
                          <PersonRoundedIcon sx={{ color: '#64748B', fontSize: 18 }} />
                        </InputAdornment>
                      ),
                      sx: { borderRadius: 2, bgcolor: '#F8FAFC' }
                    }
                  }}
                />
              </Grid>

              {/* Dispatch Date & Time */}
              <Grid size={{ xs: 12, sm: 6 }}>
                <Typography variant="caption" sx={{ fontWeight: 800, color: '#475569', mb: 0.5, display: 'block' }}>
                  Dispatch Date *
                </Typography>
                <TextField
                  fullWidth
                  type="date"
                  size="small"
                  value={dispatchDate}
                  onChange={(e) => setDispatchDate(e.target.value)}
                  slotProps={{
                    input: {
                      startAdornment: (
                        <InputAdornment position="start">
                          <CalendarMonthRoundedIcon sx={{ color: '#64748B', fontSize: 18 }} />
                        </InputAdornment>
                      ),
                      sx: { borderRadius: 2, bgcolor: '#F8FAFC' }
                    }
                  }}
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 6 }}>
                <Typography variant="caption" sx={{ fontWeight: 800, color: '#475569', mb: 0.5, display: 'block' }}>
                  Dispatch Time *
                </Typography>
                <TextField
                  fullWidth
                  type="time"
                  size="small"
                  autoComplete="off"
                  value={dispatchTime}
                  onChange={(e) => setDispatchTime(e.target.value)}
                  slotProps={{
                    input: {
                      startAdornment: (
                        <InputAdornment position="start">
                          <AccessTimeRoundedIcon sx={{ color: '#059669', fontSize: 18 }} />
                        </InputAdornment>
                      ),
                      sx: { borderRadius: 2, bgcolor: '#F8FAFC' }
                    }
                  }}
                />
              </Grid>

              {/* Transport / LR No. */}
              <Grid size={{ xs: 12 }}>
                <Typography variant="caption" sx={{ fontWeight: 800, color: '#475569', mb: 0.5, display: 'block' }}>
                  Transport / LR No. (Optional)
                </Typography>
                <TextField
                  fullWidth
                  size="small"
                  placeholder="e.g. 456720"
                  value={lrNumber}
                  onChange={(e) => setLrNumber(e.target.value)}
                  slotProps={{
                    input: {
                      startAdornment: (
                        <InputAdornment position="start">
                          <DescriptionRoundedIcon sx={{ color: '#64748B', fontSize: 18 }} />
                        </InputAdornment>
                      ),
                      sx: { borderRadius: 2, bgcolor: '#F8FAFC' }
                    }
                  }}
                />
              </Grid>

              {/* Remarks */}
              <Grid size={{ xs: 12 }}>
                <Typography variant="caption" sx={{ fontWeight: 800, color: '#475569', mb: 0.5, display: 'block' }}>
                  Remarks (Optional)
                </Typography>
                <TextField
                  fullWidth
                  multiline
                  rows={2}
                  size="small"
                  placeholder="e.g. Full load, dispatch to client site..."
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  sx={{ bgcolor: '#F8FAFC', borderRadius: 2 }}
                />
              </Grid>
            </Grid>
          </Paper>
        </Box>
      </Box>

      {/* 3. DISPATCH BOXES / STONES ACTION BAR (Under 2 Columns, exact match to Image 5) */}
      <Box sx={{ mb: 3, p: 2, bgcolor: '#F0F9FF', border: '1.5px solid #BAE6FD', borderRadius: 3, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <LocalShippingRoundedIcon sx={{ color: '#0284C7', fontSize: 24 }} />
          <Typography variant="subtitle1" sx={{ fontWeight: 800, color: '#0F172A' }}>
            {isDirectDispatchMode ? 'Direct Stone Dispatch' : 'Dispatch Boxes'}{' '}
            <Typography component="span" variant="caption" sx={{ color: '#64748B', fontWeight: 600 }}>
              ({isDirectDispatchMode ? 'Pick whole stones OR expand to select internal pieces' : 'Select packed boxes for this vehicle'})
            </Typography>
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
          <Typography variant="body2" sx={{ fontWeight: 800, color: '#0369A1' }}>
            Selected:{' '}
            <strong>
              {selectedBoxes.length} {isDirectDispatchMode ? (selectedBoxes.length !== 1 ? 'Stones' : 'Stone') : (selectedBoxes.length !== 1 ? 'Boxes' : 'Box')}
            </strong>{' '}
            | <strong>{selectedPiecesCount} Pieces</strong> | <strong>{selectedArea} Sq.Ft</strong>
          </Typography>

          <Button
            variant="contained"
            disabled={isDispatching || (isDirectDispatchMode ? selectedPiecesCount === 0 : selectedBoxes.length === 0)}
            onClick={handleCompleteDispatch}
            startIcon={<AddRoundedIcon />}
            sx={{
              bgcolor: '#0284C7',
              color: '#FFFFFF',
              fontWeight: 800,
              borderRadius: 2,
              px: 2.5,
              textTransform: 'none',
              boxShadow: 'none',
              '&:hover': { bgcolor: '#0369A1' }
            }}
          >
            + Add to Dispatch
          </Button>
        </Box>
      </Box>

      {/* 4. DISPATCH BATCHES (VEHICLES) TABLE (Image 5) */}
      <Paper elevation={0} sx={{ p: { xs: 2, sm: 2.5 }, mb: 4, borderRadius: 3.5, border: '1.5px solid #E2E8F0', bgcolor: '#FFFFFF' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2, flexWrap: 'wrap', gap: 1.5 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
            <LayersRoundedIcon sx={{ color: '#059669', fontSize: 22 }} />
            <Typography variant="subtitle1" sx={{ fontWeight: 800, color: '#0F172A' }}>
              Dispatch Batches (Vehicles)
            </Typography>
          </Box>

          <Button
            size="small"
            variant="outlined"
            startIcon={<AddRoundedIcon />}
            onClick={handleAddAnotherVehicle}
            sx={{
              borderRadius: 2,
              fontWeight: 700,
              textTransform: 'none',
              borderColor: '#0284C7',
              color: '#0284C7',
              '&:hover': { bgcolor: '#F0F9FF' }
            }}
          >
            + Add Another Vehicle
          </Button>
        </Box>

        {isCompact ? (
          dispatchBatches.length === 0 ? (
            <Paper elevation={0} sx={{ p: 4, textAlign: 'center', color: '#94A3B8', borderRadius: 2.5, border: '1px solid #E2E8F0' }}>
              No vehicle dispatches created yet. Select packed boxes above and tap "+ Add to Dispatch".
            </Paper>
          ) : (
            <Stack spacing={1.5}>
              {dispatchBatches.map((batch: any, bIdx: number) => (
                <Card key={batch.id} elevation={0} sx={{ p: 1.75, borderRadius: 2.5, border: '1px solid #E2E8F0', bgcolor: '#FFFFFF' }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 1 }}>
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                        <Chip label={`#${bIdx + 1}`} size="small" sx={{ fontWeight: 800, height: 20, bgcolor: '#F1F5F9', color: '#475569' }} />
                        <DirectionsCarRoundedIcon sx={{ color: '#059669', fontSize: 18 }} />
                        <Typography variant="body2" sx={{ fontWeight: 800, color: '#0F172A' }}>{batch.vehicleNumber}</Typography>
                      </Box>
                      <Typography variant="caption" sx={{ display: 'block', color: '#334155', fontWeight: 600, mt: 0.5 }}>
                        Driver: {batch.driverName} • {batch.dispatchTime}
                      </Typography>
                      <Typography variant="caption" sx={{ display: 'block', color: '#0284C7', fontWeight: 700, mt: 0.25 }}>
                        {batch.pieceCount} Pieces • {batch.area} Sq.Ft
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', gap: 0.5, flexShrink: 0 }}>
                      <IconButton size="small" onClick={() => setViewSlipBatch(batch)} aria-label="View Slip" sx={{ width: 34, height: 34, color: '#0284C7', bgcolor: '#F0F9FF' }}>
                        <VisibilityRoundedIcon fontSize="small" />
                      </IconButton>
                      <IconButton size="small" onClick={() => handleDeleteBatch(batch.id, batch.vehicleNumber)} aria-label="Delete Dispatch" sx={{ width: 34, height: 34, color: '#DC2626', bgcolor: '#FEF2F2' }}>
                        <DeleteOutlineRoundedIcon fontSize="small" />
                      </IconButton>
                    </Box>
                  </Box>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mt: 1 }}>
                    {batch.boxCodes.map((code: string, cIdx: number) => (
                      <Chip key={`${code}_${cIdx}`} label={code} size="small" sx={{ bgcolor: '#DCFCE7', color: '#166534', fontWeight: 800, fontSize: '0.72rem' }} />
                    ))}
                  </Box>
                </Card>
              ))}
            </Stack>
          )
        ) : (
        <TableContainer sx={{ border: '1px solid #E2E8F0', borderRadius: 2.5, overflowX: 'auto' }}>
          <Table size="small" sx={{ minWidth: 780 }}>
            <TableHead sx={{ bgcolor: '#F8FAFC' }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 800, color: '#475569', fontSize: '0.75rem', textTransform: 'uppercase', py: 1.5 }}>#</TableCell>
                <TableCell sx={{ fontWeight: 800, color: '#475569', fontSize: '0.75rem', textTransform: 'uppercase', py: 1.5 }}>Vehicle Number</TableCell>
                <TableCell sx={{ fontWeight: 800, color: '#475569', fontSize: '0.75rem', textTransform: 'uppercase', py: 1.5 }}>Driver Name</TableCell>
                <TableCell sx={{ fontWeight: 800, color: '#475569', fontSize: '0.75rem', textTransform: 'uppercase', py: 1.5 }}>
                  {isDirectDispatchMode ? 'Stones Dispatched' : 'Boxes Dispatched'}
                </TableCell>
                <TableCell sx={{ fontWeight: 800, color: '#475569', fontSize: '0.75rem', textTransform: 'uppercase', py: 1.5 }}>Pieces</TableCell>
                <TableCell sx={{ fontWeight: 800, color: '#475569', fontSize: '0.75rem', textTransform: 'uppercase', py: 1.5 }}>Area (Sq.Ft)</TableCell>
                <TableCell sx={{ fontWeight: 800, color: '#475569', fontSize: '0.75rem', textTransform: 'uppercase', py: 1.5 }}>Dispatch Time</TableCell>
                <TableCell sx={{ fontWeight: 800, color: '#475569', fontSize: '0.75rem', textTransform: 'uppercase', py: 1.5, textAlign: 'center' }}>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {dispatchBatches.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} align="center" sx={{ py: 6, color: '#94A3B8' }}>
                    No vehicle dispatches created yet. Select packed boxes above and click "+ Add to Dispatch".
                  </TableCell>
                </TableRow>
              ) : (
                dispatchBatches.map((batch: any, bIdx: number) => (
                  <TableRow key={batch.id} hover sx={{ bgcolor: '#FFFFFF' }}>
                    <TableCell sx={{ py: 1.5, fontWeight: 700, color: '#64748B' }}>{bIdx + 1}</TableCell>
                    <TableCell sx={{ py: 1.5 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <DirectionsCarRoundedIcon sx={{ color: '#059669', fontSize: 18 }} />
                        <Typography variant="body2" sx={{ fontWeight: 800, color: '#0F172A' }}>
                          {batch.vehicleNumber}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell sx={{ py: 1.5 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <PersonRoundedIcon sx={{ color: '#64748B', fontSize: 16 }} />
                        <Typography variant="body2" sx={{ fontWeight: 600, color: '#334155' }}>
                          {batch.driverName}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell sx={{ py: 1.5 }}>
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                        {batch.boxCodes.map((code: string, cIdx: number) => (
                          <Chip key={`${code}_${cIdx}`} label={code} size="small" sx={{ bgcolor: '#DCFCE7', color: '#166534', fontWeight: 800, fontSize: '0.72rem' }} />
                        ))}
                      </Box>
                    </TableCell>
                    <TableCell sx={{ py: 1.5, fontWeight: 700 }}>{batch.pieceCount}</TableCell>
                    <TableCell sx={{ py: 1.5, fontWeight: 800 }}>{batch.area}</TableCell>
                    <TableCell sx={{ py: 1.5, color: '#64748B', fontSize: '0.8rem', fontWeight: 600 }}>{batch.dispatchTime}</TableCell>
                    <TableCell sx={{ py: 1.5, textAlign: 'center' }}>
                      <Tooltip title="View / Print Dispatch Slip">
                        <IconButton size="small" onClick={() => setViewSlipBatch(batch)} sx={{ color: '#0284C7', bgcolor: '#F0F9FF', mr: 1, '&:hover': { bgcolor: '#E0F2FE' } }}>
                          <VisibilityRoundedIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Revert / Delete Dispatch Batch">
                        <IconButton size="small" onClick={() => handleDeleteBatch(batch.id, batch.vehicleNumber)} sx={{ color: '#DC2626', bgcolor: '#FEF2F2', '&:hover': { bgcolor: '#FEE2E2' } }}>
                          <DeleteOutlineRoundedIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
        )}
      </Paper>

      {/* 5. DOCKED BOTTOM BAR (Image 5) */}
      <Paper
        elevation={4}
        sx={{
          position: { xs: 'static', sm: 'sticky' },
          bottom: 16,
          width: '100%',
          mt: 4,
          p: { xs: 1.75, sm: 2 },
          px: { xs: 2, sm: 3 },
          borderRadius: 3.5,
          border: '1.5px solid',
          borderColor: dispatchBatches.length > 0 ? '#86EFAC' : '#E2E8F0',
          bgcolor: dispatchBatches.length > 0 ? '#F0FDF4' : '#FFFFFF',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 1.5,
          zIndex: 1000,
          boxShadow: '0 8px 30px rgba(0,0,0,0.1)'
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
          <Box sx={{ p: 0.6, bgcolor: '#DCFCE7', color: '#166534', borderRadius: '50%', display: 'flex' }}>
            <CheckRoundedIcon sx={{ fontSize: 18 }} />
          </Box>
          <Typography variant="body2" sx={{ fontWeight: 800, color: '#0F172A' }}>
            {dispatchBatches.length > 0 
              ? `Order Dispatched (${allDispatchedVehicles.join(', ') || 'Vehicle Assigned'})` 
              : 'Ready to Dispatch'}
          </Typography>
          <Divider orientation="vertical" flexItem sx={{ mx: 0.5, borderColor: '#CBD5E1' }} />
          <Typography variant="caption" sx={{ fontWeight: 700, color: '#475569', fontSize: '0.8rem' }}>
            {(() => {
              const unitCount = totalDispatchedBoxesCount > 0 ? totalDispatchedBoxesCount : totalBoxesCount;
              const unitLabel = isDirectDispatchMode ? (unitCount === 1 ? 'Stone' : 'Stones') : (unitCount === 1 ? 'Box' : 'Boxes');
              const dispatchedPiecesTotal = dispatchBatches.reduce((acc, b) => acc + b.pieceCount, 0);
              const dispatchedAreaTotal = dispatchBatches.reduce((acc, b) => acc + parseFloat(b.area || 0), 0);
              const piecesDisplay = dispatchedPiecesTotal > 0 ? `${dispatchedPiecesTotal}/${allPieces.length}` : `${allPieces.length}`;
              const areaDisplay = dispatchedAreaTotal > 0 ? dispatchedAreaTotal.toFixed(2) : totalProjectArea;
              return `${unitCount} ${unitLabel} • ${piecesDisplay} Pieces • ${areaDisplay} Sq.Ft`;
            })()}
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap', width: { xs: '100%', sm: 'auto' } }}>
          <Button
            variant="outlined"
            onClick={() => navigate(`/projects/${projectId}`)}
            sx={{
              flex: { xs: '1 1 auto', sm: 'none' },
              borderRadius: 2,
              fontWeight: 700,
              textTransform: 'none',
              borderColor: '#CBD5E1',
              color: '#334155',
              '&:hover': { bgcolor: '#F8FAFC' }
            }}
          >
            Back to Project
          </Button>

          <Button
            variant="contained"
            disabled={isDispatching || (isDirectDispatchMode ? selectedPiecesCount === 0 : selectedBoxes.length === 0)}
            startIcon={<LocalShippingRoundedIcon />}
            onClick={handleCompleteDispatch}
            sx={{
              flex: { xs: '1 1 auto', sm: 'none' },
              bgcolor: '#059669',
              color: '#FFFFFF',
              fontWeight: 800,
              borderRadius: 2.5,
              px: 3,
              py: 1,
              textTransform: 'none',
              boxShadow: '0 2px 10px rgba(5, 150, 105, 0.25)',
              '&:hover': { bgcolor: '#047857' }
            }}
          >
            Update Dispatch Info
          </Button>
        </Box>
      </Paper>

      {/* 6. VIEW DISPATCH SLIP MODAL (Change 7: Uniform UI, Client Name auto-fetched, Pieces count only, Box count shown) */}
      <Dialog open={Boolean(viewSlipBatch)} onClose={() => setViewSlipBatch(null)} maxWidth="sm" fullWidth fullScreen={isMobile} slotProps={{ paper: { sx: { borderRadius: { xs: 0, sm: 3.5 }, p: { xs: 0, sm: 1 } } } }}>
        <DialogTitle sx={{ fontWeight: 900, color: '#0F172A', display: 'flex', justifyContent: 'space-between', alignItems: 'center', pb: 1.5, borderBottom: '1px solid #F1F5F9' }}>
          Dispatch Challan / Gate Pass
          <IconButton onClick={() => setViewSlipBatch(null)} size="small"><CloseRoundedIcon fontSize="small" /></IconButton>
        </DialogTitle>
        <DialogContent sx={{ pt: 2.5 }}>
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 1.5, mb: 2.5 }}>
            <Box sx={{ p: 1.5, borderRadius: 2, bgcolor: '#F8FAFC', border: '1px solid #E2E8F0' }}>
              <Typography variant="caption" sx={{ color: '#64748B', fontWeight: 700, display: 'block', mb: 0.25, letterSpacing: '0.4px' }}>PROJECT</Typography>
              <Typography variant="body2" sx={{ fontWeight: 800, color: '#0F172A', fontSize: '0.92rem' }}>{projectName || projectData?.name || '-'}</Typography>
            </Box>

            <Box sx={{ p: 1.5, borderRadius: 2, bgcolor: '#F8FAFC', border: '1px solid #E2E8F0' }}>
              <Typography variant="caption" sx={{ color: '#64748B', fontWeight: 700, display: 'block', mb: 0.25, letterSpacing: '0.4px' }}>CLIENT NAME</Typography>
              <Typography variant="body2" sx={{ fontWeight: 800, color: '#0F172A', fontSize: '0.92rem' }}>{projectData?.clientName || '-'}</Typography>
            </Box>

            <Box sx={{ p: 1.5, borderRadius: 2, bgcolor: '#F8FAFC', border: '1px solid #E2E8F0' }}>
              <Typography variant="caption" sx={{ color: '#64748B', fontWeight: 700, display: 'block', mb: 0.25, letterSpacing: '0.4px' }}>VEHICLE NUMBER</Typography>
              <Typography variant="body2" sx={{ fontWeight: 800, color: '#059669', fontSize: '0.92rem' }}>{viewSlipBatch?.vehicleNumber || '-'}</Typography>
            </Box>

            <Box sx={{ p: 1.5, borderRadius: 2, bgcolor: '#F8FAFC', border: '1px solid #E2E8F0' }}>
              <Typography variant="caption" sx={{ color: '#64748B', fontWeight: 700, display: 'block', mb: 0.25, letterSpacing: '0.4px' }}>DRIVER NAME</Typography>
              <Typography variant="body2" sx={{ fontWeight: 800, color: '#0F172A', fontSize: '0.92rem' }}>{viewSlipBatch?.driverName || '-'}</Typography>
            </Box>

            <Box sx={{ p: 1.5, borderRadius: 2, bgcolor: '#F8FAFC', border: '1px solid #E2E8F0' }}>
              <Typography variant="caption" sx={{ color: '#64748B', fontWeight: 700, display: 'block', mb: 0.25, letterSpacing: '0.4px' }}>DISPATCH DATE & TIME</Typography>
              <Typography variant="body2" sx={{ fontWeight: 800, color: '#0F172A', fontSize: '0.92rem' }}>{viewSlipBatch?.dispatchTime || '-'}</Typography>
            </Box>

            <Box sx={{ p: 1.5, borderRadius: 2, bgcolor: '#F8FAFC', border: '1px solid #E2E8F0' }}>
              <Typography variant="caption" sx={{ color: '#64748B', fontWeight: 700, display: 'block', mb: 0.25, letterSpacing: '0.4px' }}>TRANSPORT / LR NO.</Typography>
              <Typography variant="body2" sx={{ fontWeight: 800, color: '#0F172A', fontSize: '0.92rem' }}>{viewSlipBatch?.lrNumber || '-'}</Typography>
            </Box>

            <Box sx={{ p: 1.5, borderRadius: 2, bgcolor: '#F8FAFC', border: '1px solid #E2E8F0' }}>
              <Typography variant="caption" sx={{ color: '#64748B', fontWeight: 700, display: 'block', mb: 0.25, letterSpacing: '0.4px' }}>TOTAL DISPATCHED</Typography>
              <Typography variant="body2" sx={{ fontWeight: 800, color: '#0284C7', fontSize: '0.92rem' }}>{viewSlipBatch?.pieceCount || 0} Pieces</Typography>
            </Box>

            <Box sx={{ p: 1.5, borderRadius: 2, bgcolor: '#F8FAFC', border: '1px solid #E2E8F0' }}>
              <Typography variant="caption" sx={{ color: '#64748B', fontWeight: 700, display: 'block', mb: 0.25, letterSpacing: '0.4px' }}>REMARKS</Typography>
              <Typography variant="body2" sx={{ fontWeight: 700, color: '#334155', fontSize: '0.9rem' }}>{viewSlipBatch?.remarks || '-'}</Typography>
            </Box>
          </Box>

          <Box sx={{ p: 1.75, borderRadius: 2.5, bgcolor: '#F0FDF4', border: '1px solid #BBF7D0' }}>
            <Typography variant="subtitle2" sx={{ fontWeight: 800, color: '#166534', mb: 1 }}>
              {isDirectDispatchMode ? 'Stones' : 'Boxes'} in this Vehicle ({(viewSlipBatch?.boxCodes || []).length}):
            </Typography>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
              {(viewSlipBatch?.boxCodes || []).map((bCode: string, cIdx: number) => (
                <Chip key={`${bCode}_${cIdx}`} label={bCode} sx={{ bgcolor: '#DCFCE7', color: '#166534', fontWeight: 800, border: '1px solid #86EFAC' }} />
              ))}
            </Box>
            {Array.isArray(viewSlipBatch?.pieces) && viewSlipBatch.pieces.length > 0 && (
              <Box sx={{ mt: 1.5, pt: 1.25, borderTop: '1px dashed #86EFAC' }}>
                <Typography variant="caption" sx={{ fontWeight: 800, color: '#166534', display: 'block', mb: 0.75 }}>
                  Loaded Pieces ({viewSlipBatch.pieces.length}) — {viewSlipBatch.area} Sq.Ft:
                </Typography>
                <Box sx={{ maxHeight: 160, overflowY: 'auto', display: 'flex', flexWrap: 'wrap', gap: 0.6 }}>
                  {viewSlipBatch.pieces.map((p: any, idx: number) => (
                    <Chip
                      key={p.id || idx}
                      size="small"
                      label={`#${p.pieceNumber || idx + 1} ${p.productName || 'Piece'} (${parsePieceArea(p.size || slab?.size).toFixed(2)} Sq.Ft)`}
                      sx={{ bgcolor: '#FFFFFF', color: '#0F172A', fontWeight: 700, fontSize: '0.7rem', border: '1px solid #BBF7D0' }}
                    />
                  ))}
                </Box>
              </Box>
            )}
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 2, flexWrap: 'wrap', gap: 1 }}>
          <Button startIcon={<PrintRoundedIcon />} onClick={() => window.print()} variant="outlined" sx={{ fontWeight: 700, textTransform: 'none', width: { xs: '100%', sm: 'auto' } }}>
            Print Gate Pass
          </Button>
          <Button onClick={() => setViewSlipBatch(null)} variant="contained" sx={{ bgcolor: '#0284C7', fontWeight: 800, textTransform: 'none', width: { xs: '100%', sm: 'auto' } }}>
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default DispatchWorkspace;
