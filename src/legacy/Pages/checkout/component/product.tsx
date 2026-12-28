import { Box, Divider, Flex, Grid, Image, Text } from "@chakra-ui/react";
import useShoppingCart from "../../shoppingCart/hooks/useShoppingCart";

const Product = () => {
    const { productsInShoppingCart } = useShoppingCart();
    const { products, total } = productsInShoppingCart;
    // console.log(products)

    return (
        <Box>
            {/* Header */}
            <Grid 
                display={{ base: "none", md: "grid" }}
                templateColumns="minmax(0, 2fr) repeat(3, minmax(0, 1fr))"
                gap={4} 
                mb={4} 
                p={4} 
                fontWeight="bold" 
                borderBottom="1px solid #ddd"
                pb={2}
            >
                <Text>Product</Text>
                <Text textAlign="center">Unit Price</Text>
                <Text textAlign="center">Quantity</Text>
                <Text textAlign="center">Total</Text>
            </Grid>
            
            {/* Product List */}
            <Box border="1px solid #ddd" p={{ base: 3, md: 4 }}>
                {products.map((item) => (
                    <Grid
                        key={item.products.id}
                        templateColumns={{ base: "minmax(0, 1fr) minmax(0, 1fr)", md: "minmax(0, 2fr) repeat(3, minmax(0, 1fr))" }}
                        templateAreas={{ base: '"product product" "unit quantity" "total total"', md: '"product unit quantity total"' }}
                        gap={{ base: 3, md: 4 }}
                        alignItems="center"
                        mb={{ base: 5, md: 4 }}
                    >
                        {/* Product Details */}
                        <Flex gridArea="product" alignItems="center" gap={{ base: 3, md: 4 }} minW={0}>
                            <Image
                                src={item.products.image![0]}
                                width={{ base: 56, md: 70 }}
                                height={{ base: 56, md: 70 }}
                                objectFit="cover"
                                flexShrink={0}
                                alt="Product Image"
                            />
                            <Box minW={0}>
                                <Text fontSize="md" overflowWrap="anywhere">{item.products.product_name}</Text>
                                <Text fontSize="sm">Size: {item.selectedSize}</Text>
                                <Text fontSize="sm">Color: {item.selectedColor}</Text>
                                <Text fontSize="sm">Weight: {item.products.weight! * item.quantity}</Text>
                            </Box>
                        </Flex>
                        
                        {/* Unit Price */}
                        <Box gridArea="unit" display="flex" justifyContent={{ base: "space-between", md: "center" }} gap={2}>
                            <Text display={{ base: "block", md: "none" }} fontSize="xs" color="gray.600">Unit price</Text>
                            <Text textAlign="center">Rp {item.products.price}</Text>
                        </Box>
                        
                        {/* Quantity */}
                        <Box gridArea="quantity" display="flex" justifyContent={{ base: "space-between", md: "center" }} gap={2}>
                            <Text display={{ base: "block", md: "none" }} fontSize="xs" color="gray.600">Quantity</Text>
                            <Text textAlign="center">{item.quantity}</Text>
                        </Box>
                        
                        {/* Total */}
                        <Box gridArea="total" display="flex" justifyContent={{ base: "space-between", md: "center" }} gap={2}>
                            <Text display={{ base: "block", md: "none" }} fontSize="xs" color="gray.600">Total</Text>
                            <Text textAlign="center">Rp {item.sub_total}</Text>
                        </Box>
                    </Grid>
                ))}
                
                {/* Total Price */}
                <Divider orientation='horizontal' mt={4} mb={4} />
                <Flex justifyContent="flex-end">
                    <Text fontSize="lg">Total: Rp {total}</Text>
                </Flex>
            </Box>
        </Box>
    );
}

export default Product;
