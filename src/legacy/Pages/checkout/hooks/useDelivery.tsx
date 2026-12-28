import { useEffect } from "react";
import useDeliveryStore from "../../../store/useDeliveryStore";

// RajaOngkir has been removed from the checkout flow. Shipping is arranged manually.
const MANUAL_DELIVERY = { service: "Manual arrangement", description: "Shipping cost will be confirmed separately", cost: [] as { value: number; etd: string; note: string }[] };
export default function useDelivery() {
  const selectedService = useDeliveryStore((state) => state.selectedService);
  const setSelectedService = useDeliveryStore((state) => state.setSelectedService);
  useEffect(() => { if (!selectedService) setSelectedService(MANUAL_DELIVERY); }, [selectedService, setSelectedService]);
  return { deliveryResults: [], loading: false, selectedCourier: "manual", selectedService: selectedService || MANUAL_DELIVERY, handleCourierChange: () => undefined, handleServiceChange: () => setSelectedService(MANUAL_DELIVERY) };
}
