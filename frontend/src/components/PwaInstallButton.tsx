import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Typography,
} from '@mui/material';
import { Download, Smartphone } from 'lucide-react';
import { useState } from 'react';
import { usePwaInstall } from '../pwa/usePwaInstall';

interface PwaInstallButtonProps {
  fullWidth?: boolean;
  onAction?: () => void;
}

export function PwaInstallButton({ fullWidth = false, onAction }: PwaInstallButtonProps) {
  const { canInstallNatively, showIosHint, promptInstall } = usePwaInstall();
  const [iosDialogOpen, setIosDialogOpen] = useState(false);

  if (!canInstallNatively && !showIosHint) {
    return null;
  }

  const handleClick = async () => {
    if (canInstallNatively) {
      await promptInstall();
      onAction?.();
      return;
    }
    setIosDialogOpen(true);
  };

  return (
    <>
      <Button
        size="small"
        variant="outlined"
        fullWidth={fullWidth}
        startIcon={canInstallNatively ? <Download size={15} /> : <Smartphone size={15} />}
        onClick={handleClick}
        sx={{
          borderColor: '#DCE5DE',
          color: '#064E3B',
          bgcolor: '#E6F4EF',
          '&:hover': { bgcolor: '#DCEFE7', borderColor: '#064E3B' },
        }}
      >
        Install App
      </Button>

      <Dialog open={iosDialogOpen} onClose={() => setIosDialogOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle>Install Nammude Mahallu</DialogTitle>
        <DialogContent dividers>
          <Typography variant="body2">
            To install this app on your iPhone or iPad, tap the <strong>Share</strong> button in
            Safari&apos;s toolbar and select <strong>Add to Home Screen</strong>.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setIosDialogOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
