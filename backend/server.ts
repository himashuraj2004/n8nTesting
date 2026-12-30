import { createServer } from 'node:http';

type Role = 'CEO' | 'ADMIN' | 'MANAGER' | 'STAFF';
type Permission = 'stock.view' | 'stock.move' | 'stock.adjust' | 'product.write' | 'cost.view' | 'users.manage';
const staff: Permission[] = ['stock.view', 'stock.move'];
const manager: Permission[] = [...staff, 'stock.adjust', 'product.write', 'cost.view'];
const grants: Record<Role, Permission[]> = { STAFF: staff, MANAGER: manager, ADMIN: ['users.manage'], CEO: [...manager, 'users.manage'] };

// Data model stubs. TODO: Prisma schema, audit log, sessions
interface User { id: string; role: Role; warehouseIds: string[] }
export interface Product { id: string; sku: string; name: string; unit: string; avgCost?: number }
export interface StockMovement { productId: string; warehouseId: string; qty: number; userId: string }

// TODO: verify server-side session. Deny by default until then.
const currentUser = (): User | null => null;
const routes: Record<string, Permission> = { 'GET /api/v1/stock': 'stock.view', 'POST /api/v1/stock/movements': 'stock.move' };

createServer((req, res) => {
  const need = routes[`${req.method} ${req.url?.split('?')[0]}`];
  const user = currentUser();
  const status = !need ? 404 : !user ? 401 : !grants[user.role].includes(need) ? 403 : 501;
  res.writeHead(status).end(); // TODO: handlers, warehouse scope, hide cost fields, AI propose/confirm
}).listen(Number(process.env.PORT ?? 3000));
