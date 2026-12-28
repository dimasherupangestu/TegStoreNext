/* eslint-disable @typescript-eslint/no-explicit-any */
import { Box, Button, Center, Image, Input, Select, Text } from "@chakra-ui/react";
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
    <Box mt={5} padding={1} display={"flex"} boxShadow={"0 0 2px;"} p={2} border={"0px"} w={"100%"}>
      <Center width={{base : '100%', md : '100%', lg : 'auto', xl : 'auto'}}>
        <Box width={"200px"} display={"flex"} alignItems={"center"}>
          <Image
            src={props.image}
            width={"80px"}
            height={"80px"}
            ml={"20px"}
          />
          <Text flex="1" ml={2} fontSize={'0.8rem'}>
            {props.name}
          </Text>
        </Box>
        <Box width={"150px"} display={"flex"} >
          <Text>Rp {props.price}</Text>
        </Box>
        <Box width={"4rem"} display={"flex"} ml={-10}>
          <Select value={props.size} onChange={handleSizeChange} isDisabled={isLoading}>
            {props.sizes.map((size: string) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </Select>
        </Box>
        <Box width={"5rem"} display={"flex"} mx={4} mr={5}>
          <Select value={props.color} onChange={handleColorChange} isDisabled={isLoading}>
            {props.colors.map((color: string) => (
              <option key={color} value={color}>
                {color}
              </option>
            ))}
          </Select>
        </Box>
        <Box display={"flex"} alignItems={"center"} m={5}>
          <Button onClick={handleDecrease} isLoading={isLoading} isDisabled={isLoading || quantity <= 1}>-</Button>
          <Input
            value={quantity}
            onChange={handleQuantityChange}
            isDisabled={isLoading}
            w={"45px"}
            ml={1}
            mr={1}
          />
          <Button onClick={handleIncrease} isLoading={isLoading} isDisabled={isLoading}>+</Button>
        </Box>
        <Text flex={"1 0 0"} ml={2} mx={2}>
          Rp {props.sub_total}
        </Text>
        <Button colorScheme="red" mx={5} onClick={handleRemove} ml="auto" isLoading={isLoading} isDisabled={isLoading}>
          <MdDelete />
        </Button>
      </Center>
    </Box>
  );
};
