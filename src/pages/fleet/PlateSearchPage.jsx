import { Title } from "react-admin";
import { useNavigate } from "react-router-dom";
import { Card, CardContent } from "@mui/material";
import { VehiclePlateSearch } from "../../components/VehiclePlateSearch";
import { tr } from "../../i18n";

// Окрема сторінка пошуку: те саме, чим користується водій у застосунку.
export const PlateSearchPage = () => {
  const navigate = useNavigate();

  return (
    <Card sx={{ mt: 2 }}>
      <Title title={tr("PlateSearchPage.poshuk_tekhniky_za_nomerom")} />
      <CardContent>
        <VehiclePlateSearch onSelect={(vehicle) => navigate(`/vehicles/${vehicle.id}/show`)} />
      </CardContent>
    </Card>
  );
};
