import { Box, Button, Divider, Flex, Text } from "@chakra-ui/react"
import { FaMapMarkerAlt } from "react-icons/fa"
import useAuthStore from "../../../store/useAuthStore"
import { useNavigate } from "react-router-dom"
import { toast } from "react-toastify"

const Address = () => {
    const user = useAuthStore((state) => state.user)
    const navigate = useNavigate()
    if(user?.city == null){
        toast.error("Please fill your address first")
        navigate('/user')
    }

    // console.log("user in address", user)
    return (
        <Box>
            <Flex alignItems={"center"} gap={2}>
                <Text>
                    <FaMapMarkerAlt />
                </Text>
                <Text fontWeight={"bold"}>
                    Your Address
                </Text>       
            </Flex>
            <Box mt={5} p={{ base: 3, md: 5 }} bgColor={"#f0f0f0"} borderRadius={"10px"}>
                <Flex justifyContent={"space-between"} alignItems={{ base: "flex-start", md: "center" }} direction={{ base: "column", sm: "row" }} gap={3}>
                    <Text minW={0} overflowWrap="anywhere">{user?.full_name} | (+62){user?.phone_number}</Text>
                    <Button colorScheme={"whatsapp"} onClick={() => navigate('/user')} flexShrink={0}>Edit</Button>
                </Flex>
                <Divider orientation='horizontal' mt={2} mb={4}
                css={{
                    borderColor: "black",
                    borderWidth: "2px",
                    fontWeight: "bold"
                }}
                />
                <Text overflowWrap="anywhere">{user?.street} | Kode Pos : {user?.postal_code} | {user?.city} | {user?.province} | {user?.country}</Text>
            </Box>
        </Box>
    )
}

export default Address