import { useState } from 'react';
import {
  Fade,
  IconButton,
  Popover,
  Tooltip,
} from '@mui/material';
import PaletteRoundedIcon from '@mui/icons-material/PaletteRounded';
import { useTranslate } from 'react-admin';
import { ThemeChoices } from './ThemeChoices';

/**
 * Контрол теми у шапці: світло/темрява + палітра акцентів.
 * Вибір одразу застосовується (ThemeSettingsProvider) і зберігається
 * у localStorage, тому лишається після перезаходу.
 */
export const ThemeSettingsButton = () => {
  const translate = useTranslate();
  const [anchor, setAnchor] = useState(null);

  return (
    <>
      <Tooltip title={translate('toolsnap.theme.title')}>
        <IconButton
          onClick={(event) => setAnchor(event.currentTarget)}
          sx={{
            color: '#ffffff',
            bgcolor: 'rgba(255,255,255,0.1)',
            '&:hover': { bgcolor: 'rgba(255,255,255,0.2)' },
          }}
        >
          <PaletteRoundedIcon />
        </IconButton>
      </Tooltip>

      <Popover
        open={Boolean(anchor)}
        anchorEl={anchor}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slots={{ transition: Fade }}
        slotProps={{ transition: { timeout: 200 }, paper: { sx: { p: 2, width: 288 } } }}
      >
        <ThemeChoices />
      </Popover>
    </>
  );
};
