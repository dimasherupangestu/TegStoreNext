import {
  Box,
  Button,
  Center,
  HStack,
  Image,
  Input,
  InputGroup,
  InputRightElement,
  Text,
} from "@chakra-ui/react";
import {
  FaFacebook,
  FaGithub,
  FaInstagram,
  FaSearch,
  FaTwitter,
} from "react-icons/fa";
import { LuShoppingCart, LuUser } from "react-icons/lu";
import { Link, useNavigate } from "react-router-dom";
import useAuthStore from "../store/useAuthStore";
import { useToast } from '@chakra-ui/react'
import useSearch from "../Pages/Search/hooks/useSearch";
import { APIWithToken } from "../libs/axios";
import useShoppingCart from "../Pages/shoppingCart/hooks/useShoppingCart";
import { useEffect, useState } from "react";
import { useAsyncAction } from "../hooks/useAsyncAction";

export const Navbar = () => {
  const token = useAuthStore((state) => state.token);
  const tokenExpirationTime = useAuthStore((state) => state.tokenExpirationTime);
  const isAuthenticated =
    !!token && !!tokenExpirationTime && Date.now() <= tokenExpirationTime;
  const [keranjangId, setKeranjangId] = useState(0);
  const {productsInShoppingCart} = useShoppingCart();
  const logout = useAuthStore((state) => state.logout);
  const { isLoading: isLoggingOut, run } = useAsyncAction();
  const { handleInputChange, handleSearch, searchParams, handleKeyDown } = useSearch();
  const navigate = useNavigate();
  // console.log('tes', productsInShoppingCart)
  useEffect(() => {
    setKeranjangId(productsInShoppingCart.products.length);
  }, [productsInShoppingCart])
 
  
const toast = useToast()
  const handleCart = () => {
    if (isAuthenticated) {
      navigate("/shopping-cart");
     
      
    } else {
      navigate("/login");
      toast({
        title:"Plis login first",
        status:"error",
        position:"top"
      })
    }
  };

  const handleLogout = () =>
    run(async () => {
      try {
        await APIWithToken.delete("/users/current");
        logout();
        navigate("/login");
      } catch (error) {
        console.error("Logout failed: ", error);
      }
    });

  return (
    <Box as="nav" w="100%" bg="brand.primary">
      <Box
        w={{ base: "92%", md: "90%", lg: "80%" }}
        pt="0.4rem"
        mx={"auto"}
        justifyContent={"space-between"}
        alignItems="center"
        display={{ base: "none", md: "flex" }}
      >
        <Text fontSize={"0.6rem"} color={"white"}>
          Welcome to E-Commerce Tags Store
        </Text>
        <Box color={"white"}>
          <HStack>
            <Text fontSize={"0.7rem"}> Follow Us : </Text>
            <HStack>
              <Box _hover={{ cursor: "pointer", color: "#000" }}>
                <FaTwitter size={15} />
              </Box>
              <Box _hover={{ cursor: "pointer", color: "#000" }}>
                <FaFacebook size={15} />
              </Box>
              <Box _hover={{ cursor: "pointer", color: "#000" }}>
                <FaInstagram size={15} />
              </Box>
              <Box _hover={{ cursor: "pointer", color: "#000" }}>
                <FaGithub size={15} />
              </Box>
            </HStack>
          </HStack>
        </Box>
      </Box>
      <Box w={{ base: "92%", md: "90%", lg: "80%" }} mx="auto" py={{ base: 2, md: 1 }} px={{ base: 0, md: 2 }}>
        <Box
          display={"flex"}
          justifyContent={"space-between"}
          alignItems={"center"}
          flexWrap={{ base: "wrap", md: "nowrap" }}
          rowGap={2}
          columnGap={{ base: 0, md: 4 }}
        >
          <Box onClick={() => navigate("/")} order={1} flexShrink={0}>
            <Image
              src="/Img/logo.png"
              alt="logo"
              w={{ base: "7.5rem", sm: "8.5rem", md: "10rem" }}
              h={"2rem"}
            />
          </Box>
          <Box
            width={{ base: "100%", md: "45%", lg: "60%" }}
            order={{ base: 3, md: 2 }}
            flexShrink={0}
          >
            <InputGroup>
              <Input
                name="query"
                color="black"
                type="text"
                border={"none"}
                w={"100%"}
                h={"2.4rem"}
                bg={"#F5F5F5"}
                borderRadius={"0.2rem"}
                fontSize={"0.8rem"}
                placeholder="Search for products"
                onChange={handleInputChange}
                value={searchParams.query}
                onKeyDown={handleKeyDown}
              />
              <InputRightElement pr={4} onClick={handleSearch}>
                <FaSearch size={15} />
              </InputRightElement>
            </InputGroup>
          </Box>
          <Box
            w={{ base: "auto", md: "10rem" }}
            display="flex"
            alignItems="center"
            justifyContent="flex-end"
            order={{ base: 2, md: 3 }}
            flex={1}
          >
            <Box color={"white"} mr={{ base: 2, md: 3 }} _hover={{ cursor: "pointer" }} onClick={handleCart} pos={"relative"}>
              <LuShoppingCart size={23} />
             {keranjangId > 0 && (<Center pos={"absolute"} top={-2} left={4} bg={"#fefefe"} color={"#00AA5B"}
               w={'1.1rem'} h={'1.1rem'} textAlign={'center'} mx={'auto'} fontSize={'0.6rem'} borderRadius={"100%"}>
                <Text color={'#00AA5B'} textAlign={"center"} m={'auto'} mt={'1px'} fontWeight={'bold'}>
                 {keranjangId}
                  </Text>
               </Center>)}
            </Box>
            <Box ml={3}>
              <HStack>
                {isAuthenticated ? (
                  <>
                    <LuUser color="white" fontSize={22} onClick={() => navigate("/user")} />
                    <Button
                      ml={3}
                      bg={"#FF0000"}
                      _hover={{ bg: "#CC0000" }}
                      color={"#fff"}
                      border={"none"}
                      borderRadius={"0.3rem"}
                      w={"5rem"}
                      h={"1.6rem"}
                      fontSize={"0.7rem"}
                      onClick={handleLogout}
                      isLoading={isLoggingOut}
                      loadingText="Logging out..."
                    >
                      Logout
                    </Button>
                  </>
                ) : (
                  <>
                    <Button
                      bg={"#fff"}
                      color={"brand.primary"}
                      border={"1px solid brand.secondary"}
                      borderRadius={"0.3rem"}
                      w={{ base: "3.5rem", md: "4rem" }}
                      h={"1.6rem"}
                      fontSize={"0.7rem"}
                    >
                      <Link to="/login">Login</Link>
                    </Button>
                    <Button
                      bg={"#01A95C"}
                      _hover={{ bg: "#20DF86" }}
                      color={"#fff"}
                      border={"1px solid #FFF"}
                      borderRadius={"0.3rem"}
                      w={{ base: "3.8rem", md: "4rem" }}
                      h={"1.6rem"}
                      fontSize={"0.7rem"}
                    >
                      <Link to="/register">Register</Link>
                    </Button>
                  </>
                )}
              </HStack>
            </Box>
          </Box>
        </Box>
      </Box>
    </Box>
  );
};
