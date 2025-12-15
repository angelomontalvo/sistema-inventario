
export default {
  bootstrap: () => import('./main.server.mjs').then(m => m.default),
  inlineCriticalCss: false,
  baseHref: '/',
  locale: undefined,
  routes: [
  {
    "renderMode": 2,
    "redirectTo": "/auth",
    "route": "/"
  },
  {
    "renderMode": 2,
    "route": "/auth"
  },
  {
    "renderMode": 2,
    "route": "/products"
  },
  {
    "renderMode": 2,
    "route": "/inventory"
  },
  {
    "renderMode": 2,
    "route": "/payment"
  },
  {
    "renderMode": 2,
    "route": "/clientes"
  },
  {
    "renderMode": 2,
    "route": "/pedidos"
  }
],
  entryPointToBrowserMapping: undefined,
  assets: {
    'index.csr.html': {size: 143, hash: '6557a4af024c05fb7d42e43140759cbd8916cb1eb2006f34a352a1151efb8994', text: () => import('./assets-chunks/index_csr_html.mjs').then(m => m.default)},
    'index.server.html': {size: 143, hash: '6557a4af024c05fb7d42e43140759cbd8916cb1eb2006f34a352a1151efb8994', text: () => import('./assets-chunks/index_server_html.mjs').then(m => m.default)},
    'inventory/index.html': {size: 10363, hash: 'a0d237afa8b60a728bb85fc0004a04e9380bef59a81c485c0c1baab374dad32e', text: () => import('./assets-chunks/inventory_index_html.mjs').then(m => m.default)},
    'products/index.html': {size: 6193, hash: 'de04e65b60a63185d84bd45328f249e7f191261e88576a3d3976e15f2aca978c', text: () => import('./assets-chunks/products_index_html.mjs').then(m => m.default)},
    'pedidos/index.html': {size: 8881, hash: '37442928f99cb3174827fc10946a010da0731f3b5465b2c40b8b8700f20ad8eb', text: () => import('./assets-chunks/pedidos_index_html.mjs').then(m => m.default)},
    'clientes/index.html': {size: 11424, hash: 'a3802a3d71364fe71beeb43f72b7aa95d0db928dbae4f6acaa936f85b3a11af9', text: () => import('./assets-chunks/clientes_index_html.mjs').then(m => m.default)},
    'payment/index.html': {size: 10645, hash: '291db1705e629e8946f52784b1578808013be1a6a04764889e5ddcedad8967c7', text: () => import('./assets-chunks/payment_index_html.mjs').then(m => m.default)},
    'auth/index.html': {size: 5532, hash: '1390ed6ae0139efc84f8ba46bec02b6fd23c59509c6b190b31b66d96d5c4867b', text: () => import('./assets-chunks/auth_index_html.mjs').then(m => m.default)}
  },
};
