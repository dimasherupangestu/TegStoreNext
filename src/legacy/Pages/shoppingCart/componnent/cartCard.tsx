/* eslint-disable @typescript-eslint/no-explicit-any */
import { Box, Button, Grid, Image, Input, Select, Text } from "@chakra-ui/react";
import { useState } from "react";
import { MdDelete } from "react-icons/md";
import { useAsyncAction } from "../../../hooks/useAsyncAction";

export const CartCard = (props: any) => {
  const [quantity, setQuantity] = useState(props.quantity);
  const { isLoading, run } = useAsyncAction();

  const handleIncrease = () =>
    run(async () => {
      await props.onQuantityChange(props.id, quantity + 1, props.size, props.color);
      setQuantity(quantity + 1);
    });

  const handleDecrease = () =>
    run(async () => {
      if (quantity > 1) {
        await props.onQuantityChange(props.id, quantity - 1, props.size, props.color);
        setQuantity(quantity - 1);
      }
    });

  const handleRemove = () =>
    run(async () => {
      await props.onRemoveItem(props.id);
    });

  const handleQuantityChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const newQuantity = Math.max(1, Number.parseInt(event.target.value, 10) || 1);
    void run(async () => {
      await props.onQuantityChange(props.id, newQuantity, props.size, props.color);
      setQuantity(newQuantity);
    });
  };

  const handleSizeChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const newSize = event.target.value;
    props.onSizeChange(props.id, newSize);
  };

  const handleColorChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const newColor = event.target.value;
    props.onColorChange(props.id, newColor);
  };

  return (
    <Grid
      mt={{ base: 3, md: 0 }}
      w="100%"
      p={{ base: 3, md: 2 }}
      boxShadow="0 0 2px"
      alignItems="center"
      gap={{ base: 3, md: 2 }}
      templateColumns={{
        base: "minmax(0, 1fr) minmax(0, 1fr)",
        md: "minmax(160px, 2fr) minmax(70px, 1fr) minmax(70px, 0.8fr) minmax(70px, 0.8fr) minmax(120px, 1.3fr) minmax(90px, 1fr) 40px",
      }}
      templateAreas={{
        base: '"product product" "price size" "color quantity" "subtotal remove"',
        md: '"product price size color quantity subtotal remove"',
      }}
    >
      <Box gridArea="product" display="flex" alignItems="center" minW={0}>
        <Image
          src={props.image}
          width={{ base: "60px", md: "80px" }}
          height={{ base: "60px", md: "80px" }}
          objectFit="cover"
          flexShrink={0}
        />
        <Text minW={0} ml={2} fontSize={{ base: "sm", md: "0.8rem" }} overflowWrap="anywhere">
          {props.name}
        </Text>
      </Box>
      <Box
        gridArea="price"
        display="flex"
        justifyContent={{ base: "space-between", md: "center" }}
        alignItems="center"
      >
        <Text display={{ base: "block", md: "none" }} fontSize="xs" color="gray.600">Price</Text>
        <Text fontSize="sm">Rp {props.price}</Text>
      </Box>
      <Box
        gridArea="size"
        display="flex"
        flexDirection={{ base: "column", md: "row" }}
        gap={1}
        alignItems={{ base: "stretch", md: "center" }}
      >
        <Text display={{ base: "block", md: "none" }} fontSize="xs" color="gray.600">Size</Text>
        <Select size="sm" value={props.size} onChange={handleSizeChange} isDisabled={isLoading}>
          {props.sizes.map((size: string) => (
            <option key={size} value={size}>
              {size}
            </option>
          ))}
        </Select>
      </Box>
      <Box
        gridArea="color"
        display="flex"
        flexDirection={{ base: "column", md: "row" }}
        gap={1}
        alignItems={{ base: "stretch", md: "center" }}
      >
        <Text display={{ base: "block", md: "none" }} fontSize="xs" color="gray.600">Color</Text>
        <Select size="sm" value={props.color} onChange={handleColorChange} isDisabled={isLoading}>
          {props.colors.map((color: string) => (
            <option key={color} value={color}>
              {color}
            </option>
          ))}
        </Select>
      </Box>
      <Box
        gridArea="quantity"
        display="flex"
        flexDirection={{ base: "column", md: "row" }}
        gap={1}
        alignItems={{ base: "stretch", md: "center" }}
        justifyContent="center"
      >
        <Text display={{ base: "block", md: "none" }} fontSize="xs" color="gray.600">Quantity</Text>
        <Box display="flex" alignItems="center" justifyContent={{ base: "flex-end", md: "center" }}>
          <Button size="sm" onClick={handleDecrease} isLoading={isLoading} isDisabled={isLoading || quantity <= 1}>-</Button>
          <Input
            value={quantity}
            onChange={handleQuantityChange}
            isDisabled={isLoading}
            type="number"
            min={1}
            w="48px"
            ml={1}
            mr={1}
            size="sm"
          />
          <Button size="sm" onClick={handleIncrease} isLoading={isLoading} isDisabled={isLoading}>+</Button>
        </Box>
      </Box>
      <Box
        gridArea="subtotal"
        display="flex"
        justifyContent={{ base: "space-between", md: "center" }}
        alignItems="center"
      >
        <Text display={{ base: "block", md: "none" }} fontSize="xs" color="gray.600">Subtotal</Text>
        <Text fontSize="sm">Rp {props.sub_total}</Text>
      </Box>
      <Button
        gridArea="remove"
        colorScheme="red"
        size="sm"
        onClick={handleRemove}
        justifySelf={{ base: "end", md: "center" }}
        isLoading={isLoading}
        isDisabled={isLoading}
      >
        <MdDelete />
      </Button>
    </Grid>
  );
};
