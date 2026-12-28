import { Box, Divider, Text } from "@chakra-ui/react";
import useDelivery from "../hooks/useDelivery";
const Delivery = () => {
  const { selectedService } = useDelivery();
  return <Box p={4} borderWidth={1} borderRadius="md" boxShadow="md">
    <Text fontSize="1.2rem" fontWeight={700}>Shipping</Text>
    <Divider mt={2} mb={4} />
    <Text fontWeight="semibold">Pengiriman dikonfirmasi secara manual</Text>
    <Text color="gray.600" fontSize="sm" mt={2}>{selectedService.description}. Biaya pengiriman belum dihitung pada checkout dan akan diinformasikan terpisah.</Text>
    <Text fontSize="sm" mt={3}>Biaya pengiriman saat checkout: Rp 0</Text>
  </Box>;
};
export default Delivery;
