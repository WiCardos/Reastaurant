import fs from "node:fs/promises";
import bodyParser from "body-parser";
import express from "express";

const app = express();
const MENU_PATH = "./data/menu.json";
const ORDERS_PATH = "./data/orders.json";
const USERS_PATH = "./data/users.json";

app.use(express.static("./images"));
app.use(bodyParser.json());

app.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, PUT, POST");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  next();
});

async function readJson(path, fallback) {
  try {
    const content = await fs.readFile(path, "utf-8");
    return JSON.parse(content);
  } catch {
    return fallback;
  }
}

function nextId(items) {
  if (!Array.isArray(items) || items.length === 0) return 1;
  return Math.max(...items.map((item) => Number(item.id) || 0)) + 1;
}


//*****************/
//** Users & Auth */
//*****************/
// app.get("/users", async (req, res) => {
//   const fileContent = await fs.readFile("./data/users.json");
//   const users = JSON.parse(fileContent);
//   res.status(200).json({ users });
// });

app.get("/users", async (req, res) => {
  const users = await readJson(USERS_PATH, []);
  const safeUsers = users.map(({ password, ...rest }) => rest);
  res.status(200).json({ users: safeUsers });
});

// rota de registo
// app.post("/signup", async (req, res) => {
//   const fileContent = await fs.readFile("./data/users.json");
//   const users = JSON.parse(fileContent);

//   const newUser = req.body;
//   users.push(newUser);

//   await fs.writeFile("./data/users.json", JSON.stringify(users, null, 2));
//   res.status(200).json({ message: "User Inserted!" });
// });

app.post("/signup", async (req, res) => {
  const users = await readJson(USERS_PATH, []);
  const { name, email, password, role } = req.body;

  const newUser = {
    id: nextId(users),
    name,
    email,
    password,
    role: role || "consumidor",
  };

  users.push(newUser);
  await fs.writeFile(USERS_PATH, JSON.stringify(users, null, 2));
  res.status(201).json({ message: "User Inserted!", user: { id: newUser.id, name: newUser.name, role: newUser.role } });
});

// rota de login
// app.post("/login", async (req, res) => {
//   const fileContent = await fs.readFile("./data/users.json");
//   const users = JSON.parse(fileContent);

//   const email = req.body.email;
//   const password = req.body.password;

//   const login = users.find((u) => u.email === email && u.password === password);

//   if (!login) {
//     return res.status(422).json({
//       message: "Invalid credentials.",
//       errors: { credentials: "Invalid email or password entered." },
//     });
//   }
// 
// const AuthUser = {
//   name: login.name,
//   role: login.role,
// };

// res.json(AuthUser);
// });

app.post("/login", async (req, res) => {
  const users = await readJson(USERS_PATH, []);
  const { email, password } = req.body;

  const matchedUser = users.find(
    (u) => u.email === email && u.password === password
  );

  if (!matchedUser) {
    return res.status(422).json({
      message: "Invalid credentials.",
      errors: { credentials: "Invalid email or password entered." },
    });
  }

  const authUser = {
    id: matchedUser.id,
    name: matchedUser.name,
    role: matchedUser.role,
  };

  res.status(200).json(authUser);
});


//**********************************************/
// Menu (entradas, pratoPrincipal, sobremesas) */
//**********************************************/
app.get("/menu", async (req, res) => {
  const menu = await readJson(MENU_PATH, {
    entradas: [],
    pratoPrincipal: [],
    sobremesas: [],
  });
  res.status(200).json({ menu });
});

app.post("/menu", async (req, res) => {
  const { category, name, price } = req.body;
  const validCategories = ["entradas", "pratoPrincipal", "sobremesas"];

  if (!validCategories.includes(category) || !name?.trim()) {
    return res.status(400).json({ message: "Invalid menu item data." });
  }

  const menu = await readJson(MENU_PATH, {
    entradas: [],
    pratoPrincipal: [],
    sobremesas: [],
  });

  const allItems = [
    ...(menu.entradas || []),
    ...(menu.pratoPrincipal || []),
    ...(menu.sobremesas || []),
  ];

  const newItem = {
    id: nextId(allItems),
    category,
    name: name.trim(),
    price: Number(price) || 0,
  };

  menu[category] = [...(menu[category] || []), newItem];
  await fs.writeFile(MENU_PATH, JSON.stringify(menu, null, 2));

  res.status(201).json({ message: "Menu item added!", item: newItem, menu });
});


//********************************************************************/
// Orders (Consumer creates, Kitchen reads & updates status via PUT) */
//********************************************************************/
app.get("/orders", async (req, res) => {
  const orders = await readJson(ORDERS_PATH, []);
  res.status(200).json({ orders });
});

app.post("/orders", async (req, res) => {
  const { customerId, customerName, items } = req.body;

  if (!customerId || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ message: "Order requires customerId and items." });
  }

  const orders = await readJson(ORDERS_PATH, []);
  const newOrder = {
    id: nextId(orders),
    customerId: Number(customerId),
    customerName: customerName?.trim() || `Client #${customerId}`,
    items,
    status: "pendente",
    createdAt: new Date().toISOString(),
  };

  orders.push(newOrder);
  await fs.writeFile(ORDERS_PATH, JSON.stringify(orders, null, 2));

  res.status(201).json({ message: "Order created!", order: newOrder });
});

app.put("/orders/:id", async (req, res) => {
  const orderId = Number(req.params.id);
  const { status } = req.body;
  const allowedStatuses = ["pendente", "em confecção", "entregue"];

  if (!allowedStatuses.includes(status)) {
    return res.status(400).json({ message: "Invalid order status." });
  }

  const orders = await readJson(ORDERS_PATH, []);
  const index = orders.findIndex((o) => Number(o.id) === orderId);

  if (index === -1) {
    return res.status(404).json({ message: "Order not found." });
  }

  orders[index] = { ...orders[index], status };
  await fs.writeFile(ORDERS_PATH, JSON.stringify(orders, null, 2));

  res.status(200).json({ message: "Order updated!", order: orders[index] });
});


//********/
//** 404 */
//********/
app.use((req, res, next) => {
  if (req.method === "OPTIONS") {
    return next();
  }
  res.status(404).json({ message: "404 - Not Found" });
});

app.listen(3000, () => {
  console.log("Reastaurant backend running on http://localhost:3000");
});