import { FormEvent, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Alert,
  AlertIcon,
  Badge,
  Box,
  Button,
  FormControl,
  FormLabel,
  Heading,
  HStack,
  Image,
  Input,
  Modal,
  ModalBody,
  ModalCloseButton,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalOverlay,
  Select,
  Spinner,
  Tab,
  TabList,
  TabPanel,
  TabPanels,
  Tabs,
  Table,
  Tbody,
  Td,
  Text,
  Textarea,
  Th,
  Thead,
  Tr,
  useToast,
  VStack,
} from "@chakra-ui/react";
import axios from "axios";
import { APIWithToken } from "../../libs/axios";
import { useAsyncAction } from "../../hooks/useAsyncAction";

type Category = { id: number; category_name: string; _count: { products: number } };
type Product = {
  id: number;
  product_name: string;
  description: string;
  stock: number;
  price: number;
  color: string[];
  size: string[];
  image: string[];
  weight: number;
  rating: number;
  sales: number;
  category_id: number;
  category: { id: number; category_name: string };
};
type AdminUser = {
  email: string;
  full_name: string | null;
  role: "USER" | "ADMIN";
  phone_number: string | null;
  photo_profile: string | null;
  street: string | null;
  city: string | null;
  province: string | null;
  country: string | null;
  postal_code: string | null;
};
type AdminTransaction = {
  id: string;
  total: number;
  status: string;
  service_fee: number;
  delivery_details: unknown;
  customer_name: string;
  customer_email: string;
  payment_method: string | null;
  createad_at: string | null;
  updated_at: string | null;
  product: { id: string; product_name: string; price: number; quantity: number; productId?: number }[];
};
type EditorKind = "category" | "product" | "user";

const productFields = [
  ["product_name", "Product name"],
  ["description", "Description"],
  ["price", "Price (IDR)"],
  ["stock", "Stock"],
  ["weight", "Weight"],
  ["rating", "Rating (0-5)"],
  ["sales", "Sales"],
] as const;
const userFields = [
  ["full_name", "Full name"],
  ["phone_number", "Phone number"],
  ["street", "Street"],
  ["city", "City"],
  ["province", "Province"],
  ["country", "Country"],
  ["postal_code", "Postal code"],
] as const;

const errorMessage = (error: unknown) =>
  axios.isAxiosError(error)
    ? error.response?.data?.message || "Admin request failed."
    : error instanceof Error
      ? error.message
      : "Admin request failed.";

const getDeliverySummary = (value: unknown) => {
  let details = value;
  if (typeof details === "string") {
    try {
      details = JSON.parse(details);
    } catch {
      return { label: "Delivery details unavailable", cost: 0 };
    }
  }
  if (!details || typeof details !== "object") {
    return { label: "Delivery details unavailable", cost: 0 };
  }
  const record = details as Record<string, unknown>;
  const label = [record.description, record.service]
    .filter((part): part is string => typeof part === "string" && part.length > 0)
    .join(" — ");
  const costs = Array.isArray(record.cost) ? record.cost : [];
  const cost = costs.reduce<number>((total, entry) => {
    if (!entry || typeof entry !== "object") return total;
    const itemCost = (entry as Record<string, unknown>).value;
    return total + (typeof itemCost === "number" && Number.isFinite(itemCost) ? itemCost : 0);
  }, 0);
  return { label: label || "Delivery details unavailable", cost };
};

const AdminDashboard = () => {
  const navigate = useNavigate();
  const toast = useToast();
  const { isLoading: isSaving, run } = useAsyncAction();
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [accessStatus, setAccessStatus] = useState<number | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [transactions, setTransactions] = useState<AdminTransaction[]>([]);
  const [editorKind, setEditorKind] = useState<EditorKind | null>(null);
  const [editingId, setEditingId] = useState<number | string | null>(null);
  const [form, setForm] = useState<Record<string, string>>({});
  const [selectedTransaction, setSelectedTransaction] = useState<AdminTransaction | null>(null);

  const loadAll = async () => {
    setLoading(true);
    setLoadError("");
    setAccessStatus(null);
    try {
      const [categoryResponse, productResponse, userResponse, transactionResponse] = await Promise.all([
        APIWithToken.get("/admin/categories"),
        APIWithToken.get("/admin/products"),
        APIWithToken.get("/admin/users"),
        APIWithToken.get("/admin/transactions"),
      ]);
      setCategories(categoryResponse.data.data);
      setProducts(productResponse.data.data);
      setUsers(userResponse.data.data);
      setTransactions(transactionResponse.data.data);
    } catch (error) {
      const message = errorMessage(error);
      setAccessStatus(axios.isAxiosError(error) ? error.response?.status ?? null : null);
      setLoadError(message);
      toast({ title: message, status: "error", isClosable: true });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadAll();
  }, []);

  const openCategoryEditor = (category?: Category) => {
    setEditorKind("category");
    setEditingId(category?.id ?? null);
    setForm({ category_name: category?.category_name ?? "" });
  };

  const openProductEditor = (product?: Product) => {
    setEditorKind("product");
    setEditingId(product?.id ?? null);
    setForm({
      product_name: product?.product_name ?? "",
      description: product?.description ?? "",
      price: String(product?.price ?? ""),
      stock: String(product?.stock ?? ""),
      weight: String(product?.weight ?? ""),
      rating: String(product?.rating ?? 0),
      sales: String(product?.sales ?? 0),
      category_id: String(product?.category_id ?? product?.category.id ?? ""),
      color: product?.color.join(", ") ?? "",
      size: product?.size.join(", ") ?? "",
      image: product?.image.join("\n") ?? "",
    });
  };

  const openUserEditor = (user?: AdminUser) => {
    setEditorKind("user");
    setEditingId(user?.email ?? null);
    setForm({
      email: user?.email ?? "",
      full_name: user?.full_name ?? "",
      password: "",
      phone_number: user?.phone_number ?? "",
      street: user?.street ?? "",
      city: user?.city ?? "",
      province: user?.province ?? "",
      country: user?.country ?? "",
      postal_code: user?.postal_code ?? "",
    });
  };

  const saveEditor = (event: FormEvent) => {
    event.preventDefault();
    void run(async () => {
      try {
        if (editorKind === "category") {
          const payload = { category_name: form.category_name };
          if (editingId) await APIWithToken.patch(`/admin/categories/${editingId}`, payload);
          else await APIWithToken.post("/admin/categories", payload);
        } else if (editorKind === "product") {
          const payload = {
            product_name: form.product_name,
            description: form.description,
            price: Number(form.price),
            stock: Number(form.stock),
            weight: Number(form.weight),
            rating: Number(form.rating || 0),
            sales: Number(form.sales || 0),
            category_id: Number(form.category_id),
            color: form.color.split(",").map((value) => value.trim()).filter(Boolean),
            size: form.size.split(",").map((value) => value.trim()).filter(Boolean),
            image: form.image.split(/\r?\n/).map((value) => value.trim()).filter(Boolean),
          };
          if (editingId) await APIWithToken.patch(`/admin/products/${editingId}`, payload);
          else await APIWithToken.post("/admin/products", payload);
        } else if (editorKind === "user") {
          if (editingId) {
            const payload = Object.fromEntries(
              userFields.map(([key]) => [key, form[key] || null])
            );
            if (form.password) payload.password = form.password;
            await APIWithToken.patch(`/admin/users/${encodeURIComponent(String(editingId))}`, payload);
          } else {
            await APIWithToken.post("/admin/users", {
              email: form.email,
              full_name: form.full_name,
              password: form.password,
            });
          }
        }
        setEditorKind(null);
        toast({ title: editingId ? "Changes saved" : "Record created", status: "success" });
        await loadAll();
      } catch (error) {
        toast({ title: errorMessage(error), status: "error", isClosable: true });
      }
    });
  };

  const deleteRecord = (kind: "categories" | "products" | "users", id: number | string) => {
    if (!window.confirm(`Delete this ${kind.slice(0, -1)}?`)) return;
    void run(async () => {
      try {
        const pathId = kind === "users" ? encodeURIComponent(String(id)) : id;
        await APIWithToken.delete(`/admin/${kind}/${pathId}`);
        toast({ title: "Record deleted", status: "success" });
        await loadAll();
      } catch (error) {
        toast({ title: errorMessage(error), status: "error", isClosable: true });
      }
    });
  };

  const showTransaction = (id: string) => {
    void run(async () => {
      try {
        const response = await APIWithToken.get(`/admin/transactions/${encodeURIComponent(id)}`);
        setSelectedTransaction(response.data.data);
      } catch (error) {
        toast({ title: errorMessage(error), status: "error", isClosable: true });
      }
    });
  };

  const updateField = (name: string, value: string) =>
    setForm((current) => ({ ...current, [name]: value }));

  if (loading) {
    return <Box py={20} textAlign="center"><Spinner size="xl" /></Box>;
  }

  if (loadError && !categories.length && !products.length && !users.length && !transactions.length) {
    return (
      <Box maxW="900px" mx="auto" p={6}>
        <Alert status="error">
          <AlertIcon />
          {accessStatus === 401
            ? "Login diperlukan untuk membuka halaman admin."
            : accessStatus === 403
              ? "Akses ditolak. Akun ini tidak memiliki role ADMIN."
              : loadError}
        </Alert>
        {accessStatus === 401 ? (
          <Button mt={4} colorScheme="green" onClick={() => navigate("/admin/login")}>Admin login</Button>
        ) : accessStatus === 403 ? (
          <Button mt={4} colorScheme="green" onClick={() => navigate("/admin/login")}>Login dengan akun admin</Button>
        ) : (
          <Button mt={4} onClick={() => void run(loadAll)} isLoading={isSaving}>Retry</Button>
        )}
      </Box>
    );
  }

  return (
    <Box maxW="1200px" mx="auto" p={{ base: 4, md: 8 }}>
      <HStack justify="space-between" mb={6}>
        <Box>
          <Heading size="lg">Admin Dashboard</Heading>
          <Text color="gray.600">Manage catalog, customers, and orders.</Text>
        </Box>
        <Button onClick={() => void run(loadAll)} isLoading={isSaving}>Refresh</Button>
      </HStack>

      <Tabs colorScheme="green" isLazy>
        <TabList overflowX="auto">
          <Tab>Categories ({categories.length})</Tab>
          <Tab>Products ({products.length})</Tab>
          <Tab>Users ({users.length})</Tab>
          <Tab>Transactions ({transactions.length})</Tab>
        </TabList>

        <TabPanels>
          <TabPanel px={0}>
            <HStack justify="space-between" mb={4}>
              <Heading size="md">Categories</Heading>
              <Button colorScheme="green" onClick={() => openCategoryEditor()} isDisabled={isSaving}>Add category</Button>
            </HStack>
            <Box overflowX="auto">
              <Table size="sm">
                <Thead><Tr><Th>Name</Th><Th>Products</Th><Th>Actions</Th></Tr></Thead>
                <Tbody>
                  {categories.map((category) => (
                    <Tr key={category.id}>
                      <Td>{category.category_name}</Td>
                      <Td>{category._count.products}</Td>
                      <Td><HStack><Button size="sm" onClick={() => openCategoryEditor(category)} isDisabled={isSaving}>Edit</Button><Button size="sm" colorScheme="red" onClick={() => deleteRecord("categories", category.id)} isLoading={isSaving}>Delete</Button></HStack></Td>
                    </Tr>
                  ))}
                </Tbody>
              </Table>
            </Box>
          </TabPanel>

          <TabPanel px={0}>
            <HStack justify="space-between" mb={4}>
              <Heading size="md">Products</Heading>
              <Button colorScheme="green" onClick={() => openProductEditor()} isDisabled={isSaving}>Add product</Button>
            </HStack>
            <Box overflowX="auto">
              <Table size="sm">
                <Thead><Tr><Th>Product</Th><Th>Category</Th><Th>Price</Th><Th>Stock</Th><Th>Actions</Th></Tr></Thead>
                <Tbody>
                  {products.map((product) => (
                    <Tr key={product.id}>
                      <Td><HStack>{product.image[0] && <Image src={product.image[0]} alt="" boxSize="40px" objectFit="cover" borderRadius="md" />}<Text>{product.product_name}</Text></HStack></Td>
                      <Td>{product.category?.category_name ?? "—"}</Td>
                      <Td>Rp {product.price.toLocaleString("id-ID")}</Td>
                      <Td>{product.stock}</Td>
                      <Td><HStack><Button size="sm" onClick={() => openProductEditor(product)} isDisabled={isSaving}>Edit</Button><Button size="sm" colorScheme="red" onClick={() => deleteRecord("products", product.id)} isLoading={isSaving}>Delete</Button></HStack></Td>
                    </Tr>
                  ))}
                </Tbody>
              </Table>
            </Box>
          </TabPanel>

          <TabPanel px={0}>
            <HStack justify="space-between" mb={4}>
              <Heading size="md">Users</Heading>
              <Button colorScheme="green" onClick={() => openUserEditor()} isDisabled={isSaving}>Add user</Button>
            </HStack>
            <Box overflowX="auto">
              <Table size="sm">
                <Thead><Tr><Th>Email</Th><Th>Name</Th><Th>Role</Th><Th>Phone</Th><Th>City</Th><Th>Actions</Th></Tr></Thead>
                <Tbody>
                  {users.map((user) => (
                    <Tr key={user.email}>
                      <Td>{user.email}</Td><Td>{user.full_name || "—"}</Td><Td><Badge colorScheme={user.role === "ADMIN" ? "purple" : "gray"}>{user.role}</Badge></Td><Td>{user.phone_number || "—"}</Td><Td>{user.city || "—"}</Td>
                      <Td><HStack><Button size="sm" onClick={() => openUserEditor(user)} isDisabled={isSaving}>Edit</Button><Button size="sm" colorScheme="red" onClick={() => deleteRecord("users", user.email)} isLoading={isSaving}>Delete</Button></HStack></Td>
                    </Tr>
                  ))}
                </Tbody>
              </Table>
            </Box>
          </TabPanel>

          <TabPanel px={0}>
            <Heading size="md" mb={4}>Transactions</Heading>
            <Box overflowX="auto">
              <Table size="sm">
                <Thead><Tr><Th>Order</Th><Th>Customer</Th><Th>Date</Th><Th>Status</Th><Th>Total</Th><Th>Details</Th></Tr></Thead>
                <Tbody>
                  {transactions.map((transaction) => {
                    const delivery = getDeliverySummary(transaction.delivery_details);
                    return (
                      <Tr key={transaction.id}>
                        <Td>{transaction.id}</Td><Td>{transaction.customer_name}<br />{transaction.customer_email}</Td>
                        <Td>{transaction.createad_at ? new Date(transaction.createad_at).toLocaleString() : "—"}</Td>
                        <Td><Badge colorScheme={transaction.status === "PAID" ? "green" : transaction.status === "PENDING_PAYMENT" ? "yellow" : "red"}>{transaction.status}</Badge></Td>
                        <Td>Rp {(transaction.total + transaction.service_fee + delivery.cost).toLocaleString("id-ID")}</Td>
                        <Td><Button size="sm" onClick={() => showTransaction(transaction.id)} isLoading={isSaving}>View details</Button></Td>
                      </Tr>
                    );
                  })}
                </Tbody>
              </Table>
            </Box>
          </TabPanel>
        </TabPanels>
      </Tabs>

      <Modal isOpen={editorKind !== null} onClose={() => setEditorKind(null)} size="xl">
        <ModalOverlay />
        <ModalContent>
          <Box as="form" onSubmit={saveEditor}>
            <ModalHeader>{editingId ? "Edit" : "Create"} {editorKind}</ModalHeader>
            <ModalCloseButton />
            <ModalBody>
              <VStack spacing={4} align="stretch">
                {editorKind === "category" && (
                  <FormControl isRequired>
                    <FormLabel>Category name</FormLabel>
                    <Input value={form.category_name || ""} onChange={(event) => updateField("category_name", event.target.value)} maxLength={100} />
                  </FormControl>
                )}
                {editorKind === "product" && (
                  <>
                    {productFields.map(([name, label]) => (
                      <FormControl key={name} isRequired={name !== "rating" && name !== "sales"}>
                        <FormLabel>{label}</FormLabel>
                        <Input type={name === "product_name" || name === "description" ? "text" : "number"} min={name === "rating" ? 0 : 0} max={name === "rating" ? 5 : undefined} value={form[name] || ""} onChange={(event) => updateField(name, event.target.value)} />
                      </FormControl>
                    ))}
                    <FormControl isRequired>
                      <FormLabel>Category</FormLabel>
                      <Select placeholder="Choose category" value={form.category_id || ""} onChange={(event) => updateField("category_id", event.target.value)}>
                        {categories.map((category) => <option key={category.id} value={category.id}>{category.category_name}</option>)}
                      </Select>
                    </FormControl>
                    <FormControl><FormLabel>Sizes (comma-separated)</FormLabel><Input value={form.size || ""} onChange={(event) => updateField("size", event.target.value)} placeholder="S, M, L" /></FormControl>
                    <FormControl><FormLabel>Colors (comma-separated)</FormLabel><Input value={form.color || ""} onChange={(event) => updateField("color", event.target.value)} placeholder="Black, White" /></FormControl>
                    <FormControl><FormLabel>Image URLs (one per line)</FormLabel><Textarea value={form.image || ""} onChange={(event) => updateField("image", event.target.value)} /></FormControl>
                  </>
                )}
                {editorKind === "user" && (
                  <>
                    {!editingId && <FormControl isRequired><FormLabel>Email</FormLabel><Input type="email" value={form.email || ""} onChange={(event) => updateField("email", event.target.value)} /></FormControl>}
                    <FormControl isRequired={!editingId}><FormLabel>{editingId ? "New password (optional)" : "Initial password (at least 8 characters)"}</FormLabel><Input type="password" minLength={editingId ? undefined : 8} value={form.password || ""} onChange={(event) => updateField("password", event.target.value)} /></FormControl>
                    {userFields.map(([name, label]) => <FormControl key={name} isRequired={name === "full_name"}><FormLabel>{label}</FormLabel><Input value={form[name] || ""} onChange={(event) => updateField(name, event.target.value)} /></FormControl>)}
                  </>
                )}
              </VStack>
            </ModalBody>
            <ModalFooter gap={3}>
              <Button variant="ghost" onClick={() => setEditorKind(null)} isDisabled={isSaving}>Cancel</Button>
              <Button colorScheme="green" type="submit" isLoading={isSaving} loadingText="Saving...">Save</Button>
            </ModalFooter>
          </Box>
        </ModalContent>
      </Modal>

      <Modal isOpen={selectedTransaction !== null} onClose={() => setSelectedTransaction(null)} size="xl">
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>Transaction details</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            {selectedTransaction && (
              <VStack align="stretch" spacing={3}>
                <Text><b>Order:</b> {selectedTransaction.id}</Text>
                <Text><b>Customer:</b> {selectedTransaction.customer_name} ({selectedTransaction.customer_email})</Text>
                <Text><b>Status:</b> {selectedTransaction.status}</Text>
                <Text><b>Payment method:</b> {selectedTransaction.payment_method || "—"}</Text>
                <Text><b>Subtotal:</b> Rp {selectedTransaction.total.toLocaleString("id-ID")}</Text>
                <Text><b>Service fee:</b> Rp {selectedTransaction.service_fee.toLocaleString("id-ID")}</Text>
                <Text><b>Delivery:</b> {getDeliverySummary(selectedTransaction.delivery_details).label}</Text>
                <Text><b>Delivery cost:</b> Rp {getDeliverySummary(selectedTransaction.delivery_details).cost.toLocaleString("id-ID")}</Text>
                <Heading size="sm" mt={2}>Items</Heading>
                {selectedTransaction.product.map((item) => <Text key={item.id}>{item.product_name} — {item.quantity} × Rp {item.price.toLocaleString("id-ID")}</Text>)}
              </VStack>
            )}
          </ModalBody>
          <ModalFooter><Button onClick={() => setSelectedTransaction(null)}>Close</Button></ModalFooter>
        </ModalContent>
      </Modal>
    </Box>
  );
};

export default AdminDashboard;
