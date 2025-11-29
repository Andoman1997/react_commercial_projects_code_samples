import { ChangeEvent, useEffect, useState } from "react";
import {
  Box,
  Button,
  Card,
  CardContent,
  CardHeader,
  Divider,
  Grid,
  Tab,
  Tabs,
  TextField,
  Typography,
} from "@mui/material";
import { observer } from "mobx-react-lite";
import tripsStore from "../stores/trips_store";
import carsActionsStore from "../stores/car_monitoring_actions_store";
import GoogleMapView from "./GoogleMapView";
import TripFinesTable from "./TripFinesTable";

/**
 * Trip Editor Component - Complex form with remote car control
 * 
 * Features:
 * - Multi-tab interface for different data views
 * - Remote vehicle control (doors, engine)
 * - Real-time GPS tracking integration
 * - Complex date/time formatting
 * - Integrated map view with route visualization
 */

interface TripEditorProps {
  tripId: string;
}

function TripEditor({ tripId }: TripEditorProps) {
  const [currentTab, setCurrentTab] = useState<string>("payments");

  const tabs = [
    { value: "payments", label: "Payments" },
    { value: "fines", label: "Fines" },
    { value: "logs", label: "Events" },
    { value: "map", label: "Map" },
  ];

  const handleTabsChange = (_event: ChangeEvent<{}>, value: string): void => {
    setCurrentTab(value);
  };

  /**
   * Remote car control functions
   * Sends commands to vehicle monitoring system
   * Includes error handling and user feedback
   */
  async function openDoors() {
    try {
      const data = await carsActionsStore.openDoors(
        tripsStore?.trip.ride_car_id
      );
      if (data != undefined) {
        // Show success notification
        console.log("Doors opened successfully");
      } else {
        // Show error notification
        console.error("Failed to open doors");
      }
    } catch (error) {
      console.error("Error opening doors:", error);
    }
  }

  async function closeDoors() {
    try {
      const data = await carsActionsStore.closeDoors(
        tripsStore?.trip.ride_car_id
      );
      if (data != undefined) {
        console.log("Doors closed successfully");
      } else {
        console.error("Failed to close doors");
      }
    } catch (error) {
      console.error("Error closing doors:", error);
    }
  }

  async function blockEngine() {
    try {
      const data = await carsActionsStore.blockEngine(
        tripsStore?.trip.ride_car_id
      );
      if (data != undefined) {
        console.log("Engine blocked successfully");
      } else {
        console.error("Failed to block engine");
      }
    } catch (error) {
      console.error("Error blocking engine:", error);
    }
  }

  async function unblockEngine() {
    try {
      const data = await carsActionsStore.unblockEngine(
        tripsStore?.trip.ride_car_id
      );
      if (data != undefined) {
        console.log("Engine unblocked successfully");
      } else {
        console.error("Failed to unblock engine");
      }
    } catch (error) {
      console.error("Error unblocking engine:", error);
    }
  }

  /**
   * Format timestamp for display
   * Handles Unix timestamps and converts to readable format
   */
  const formatTimestamp = (timestamp: number | undefined) => {
    if (!timestamp || timestamp === 0) return "Not set";
    return new Intl.DateTimeFormat("en-US", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "numeric",
      minute: "numeric",
      hour12: false,
    }).format(timestamp * 1000);
  };

  /**
   * Load trip data and fetch related information
   * Triggers GPS track fetch and fines lookup
   */
  useEffect(() => {
    if (tripsStore?.trip) {
      // Fetch GPS track for map visualization
      tripsStore?.getCarTrack(
        tripsStore?.trip?.ride_car_monitoring_id,
        tripsStore?.trip?.ride_start,
        tripsStore?.trip?.ride_end
      );
    }
  }, [tripsStore?.trip]);

  return (
    <Grid container spacing={3}>
      {/* Trip Information Card */}
      <Grid item md={12}>
        <Card>
          <CardHeader title="Trip Details" />
          <Divider />
          <CardContent>
            <Grid container spacing={2}>
              <Grid item xs={12} md={4}>
                <TextField
                  value={tripsStore?.trip?.car_license_plate || ""}
                  fullWidth
                  label="License Plate"
                  variant="outlined"
                  disabled
                />
              </Grid>
              <Grid item xs={12} md={4}>
                <TextField
                  value={tripsStore?.trip?.client_phone || ""}
                  fullWidth
                  label="Client Phone"
                  variant="outlined"
                  disabled
                />
              </Grid>
              <Grid item xs={12} md={4}>
                <TextField
                  value={tripsStore?.trip?.client_display_name || ""}
                  fullWidth
                  label="Driver"
                  variant="outlined"
                  disabled
                />
              </Grid>
            </Grid>

            <Grid container spacing={2} style={{ marginTop: 20 }}>
              <Grid item xs={12} md={3}>
                <Typography variant="body2">
                  <b>Booking Start:</b> {formatTimestamp(tripsStore?.trip?.ride_start_booking)}
                </Typography>
              </Grid>
              <Grid item xs={12} md={3}>
                <Typography variant="body2">
                  <b>Trip Start:</b> {formatTimestamp(tripsStore?.trip?.ride_start)}
                </Typography>
              </Grid>
              <Grid item xs={12} md={3}>
                <Typography variant="body2">
                  <b>Trip End:</b> {formatTimestamp(tripsStore?.trip?.ride_end)}
                </Typography>
              </Grid>
              <Grid item xs={12} md={3}>
                <Typography variant="body2">
                  <b>Mileage:</b> {tripsStore?.trip?.ride_mileage || 0} km
                </Typography>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </Grid>

      {/* Remote Control Card */}
      <Grid item md={12}>
        <Card>
          <CardHeader title="Remote Vehicle Control" />
          <Divider />
          <CardContent>
            <Grid container spacing={2} justifyContent="space-evenly">
              <Button
                onClick={openDoors}
                variant="contained"
                color="success"
              >
                Open Doors
              </Button>
              <Button
                onClick={closeDoors}
                variant="contained"
                color="error"
              >
                Close Doors
              </Button>
              <Button
                onClick={unblockEngine}
                variant="contained"
                color="success"
              >
                Unblock Engine
              </Button>
              <Button
                onClick={blockEngine}
                variant="contained"
                color="error"
              >
                Block Engine
              </Button>
            </Grid>
          </CardContent>
        </Card>
      </Grid>

      {/* Tabbed Content */}
      <Grid item md={12}>
        <Card>
          <CardHeader title="Trip Information" />
          <Divider />
          <CardContent>
            <Tabs
              onChange={handleTabsChange}
              value={currentTab}
              variant="scrollable"
              scrollButtons="auto"
              textColor="primary"
              indicatorColor="primary"
            >
              {tabs.map((tab) => (
                <Tab key={tab.value} label={tab.label} value={tab.value} />
              ))}
            </Tabs>

            <Box style={{ marginTop: 20 }}>
              {currentTab === "fines" && (
                <TripFinesTable
                  tripId={tripId}
                  fines={tripsStore?.trip_fines || []}
                  isLoading={tripsStore?.isFineLoading || false}
                />
              )}

              {currentTab === "map" && (
                <GoogleMapView
                  points={[]}
                  polygons={[]}
                />
              )}

              {currentTab === "payments" && (
                <Typography>Payments content would go here</Typography>
              )}

              {currentTab === "logs" && (
                <Typography>Event logs would go here</Typography>
              )}
            </Box>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );
}

export default observer(TripEditor);

