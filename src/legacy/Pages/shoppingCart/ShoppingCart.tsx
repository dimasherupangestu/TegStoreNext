import { Box, Button, Center, Flex, Grid, Input, Text } from "@chakra-ui/react";
import { Layout } from "../../Layout";
import { GoHome } from "react-icons/go";
import { IoIosArrowForward } from "react-icons/io";
import { CartCard } from "./componnent/cartCard";
import useShoppingCart from "./hooks/useShoppingCart";
import { useNavigate } from "react-router-dom";

export const ShoppingCart = () => {
  const { productsInShoppingCart, handleUpdateChange, removeItem } = useShoppingCart();
  const { products, total } = productsInShoppingCart;
  const navigate = useNavigate();

  const handleSizeChange = (productId: number, newSize: string) => {
    const item = products.find(p => p.products.id === productId);
    if (item) {
      handleUpdateChange(productId, item.quantity, newSize, item.selectedColor);
    }
  };

  const handleColorChange = (productId: number, newColor: string) => {
    const item = products.find(p => p.products.id === productId);
    if (item) {
      handleUpdateChange(productId, item.quantity, item.selectedSize, newColor);
    }
  };

  return (
    <Box w="100%" minH="100vh">
      <Layout>
        <Box p={3} display="flex" bg="#F8F8F8">
          <Center w={{ base: "92%", md: "90%", lg: "80%" }} mx="auto" justifyContent="flex-start">
            <GoHome fontSize={"21px"} />
            <Text ml={1} mr={2}>Home</Text>
            <IoIosArrowForward fontSize={"19px"} />
            <Text ml={1} color={"green"}>Shopping Cart</Text>
          </Center>
        </Box>

        <Box w={{ base: "92%", md: "90%", lg: "80%" }} mx="auto" mt={{ base: 6, md: 12 }}>
          <Box>
            <Grid
              display={{ base: "none", md: "grid" }}
              templateColumns="minmax(160px, 2fr) minmax(70px, 1fr) minmax(70px, 0.8fr) minmax(70px, 0.8fr) minmax(120px, 1.3fr) minmax(90px, 1fr) 40px"
              gap={2}
              textAlign="center"
              boxShadow="0 0 1px"
              p={4}
            >
              <Text textAlign="left">Product</Text>
              <Text>Price</Text>
              <Text>Size</Text>
              <Text>Color</Text>
              <Text>Quantity</Text>
              <Text>Subtotal</Text>
              <Text />
            </Grid>
            {products.map((item) => (
              <CartCard
                key={item.products.id}
                image={item.products.image![0]}
                name={item.products.product_name}
                price={item.products.price}
                id={item.products.id}
                quantity={item.quantity}
                sub_total={item.sub_total}
                size={item.selectedSize}
                color={item.selectedColor}
                sizes={item.products.size}
                colors={item.products.color}
                onQuantityChange={handleUpdateChange}
                onSizeChange={handleSizeChange}
                onColorChange={handleColorChange}
                onRemoveItem={removeItem}
              />
            ))}
          </Box>

          <Flex
            mt={{ base: 6, md: 10 }}
            mb={10}
            direction={{ base: "column", lg: "row" }}
            align={{ base: "stretch", lg: "flex-start" }}
            justify="space-between"
            gap={6}
          >
            <Flex
              direction={{ base: "column", sm: "row" }}
              gap={3}
              w={{ base: "100%", lg: "auto" }}
              align={{ base: "stretch", sm: "center" }}
            >
              <Input placeholder="Coupon Code" w={{ base: "100%", sm: "250px" }} />
              <Button bg="brand.primary" color="white" flexShrink={0} w={{ base: "100%", sm: "auto" }}>Apply Coupon</Button>
            </Flex>
            <Box border="1px" w={{ base: "100%", lg: "48%" }} p={{ base: 4, md: 5 }} borderRadius={5}>
              <Text fontSize={"large"} mb={2}>Cart Total</Text>
              <Box borderBottom={"1px"} display={"flex"} justifyContent={"space-between"} mt={2} mb={1} paddingBottom={1}>
                <Text>Subtotal:</Text>
                <Text>Rp {total}</Text>
              </Box>
              <Box mt={2} display={"flex"} justifyContent={"space-between"}>
                <Text>Total:</Text>
                <Text>Rp {total}</Text>
              </Box>
              <Box display={"flex"} justifyContent={"center"} mt={5} onClick={() => navigate("/checkout")}> 
                <Button bg="brand.primary" color="white" w={{ base: "100%", sm: "auto" }}>Proceed To Checkout</Button>
              </Box>
            </Box>
          </Flex>
        </Box>
      </Layout>
    </Box>
  )
};
