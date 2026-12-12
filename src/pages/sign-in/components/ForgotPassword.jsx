import * as React from 'react';
import PropTypes from 'prop-types';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';

function ForgotPassword({ open, handleClose }) {
  return (
    <Dialog open={open} onClose={handleClose} slotProps={{ paper: { sx: { backgroundImage: 'none' } } }}>
      <DialogTitle>Забули пароль?</DialogTitle>
      <DialogContent>
        <DialogContentText>
          Попросіть замовника або адміністратора скинути пароль у картці працівника:
          вони отримають новий тимчасовий пароль для вас.
        </DialogContentText>
      </DialogContent>
      <DialogActions sx={{ pb: 3, px: 3 }}>
        <Button variant="contained" onClick={handleClose}>
          Зрозуміло
        </Button>
      </DialogActions>
    </Dialog>
  );
}

ForgotPassword.propTypes = {
  handleClose: PropTypes.func.isRequired,
  open: PropTypes.bool.isRequired,
};

export default ForgotPassword;
