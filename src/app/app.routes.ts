import { Routes } from '@angular/router';
import { Home } from './pages/home/home';
import { Login } from './pages/login/login';
import { Register } from './pages/register/register';
import { Products } from './pages/products/products';
import { ProductDetails } from './pages/product-details/product-details';
import { Cart } from './pages/cart/cart';
import { Checkout } from './pages/checkout/checkout';
import { PaymentComponent } from './pages/payment/payment';
import { CustomerDashboard } from './pages/customer-dashboard/customer-dashboard';
import { OrderHistory } from './pages/order-history/order-history';

// Customer Dashboard pages
import { MyOrders } from './pages/my-orders/my-orders';
import { TrackOrders } from './pages/track-orders/track-orders';
import { MyProfile } from './pages/my-profile/my-profile';
import { DeliveryAddress } from './pages/delivery-address/delivery-address';

export const routes: Routes = [
  {
    path: '',
    component: Home,
  },
  {
    path: 'login',
    component: Login,
  },
  {
    path: 'register',
    component: Register,
  },
  {
    path: 'products',
    component: Products,
  },
  {
    path: 'tyres',
    component: Products,
    data: { category: 'TYRE' },
  },
  {
    path: 'rims',
    component: Products,
    data: { category: 'RIM' },
  },
  {
    path: 'products/:id',
    component: ProductDetails,
  },
  {
    path: 'cart',
    component: Cart,
  },
  {
    path: 'checkout',
    component: Checkout,
  },
  {
    path: 'payment',
    component: PaymentComponent,
  },
  {
    path: 'customer-dashboard',
    component: CustomerDashboard,
  },

  // Customer Dashboard features
  {
    path: 'my-orders',
    component: MyOrders,
  },
  {
    path: 'track-orders',
    component: TrackOrders,
  },
  {
    path: 'my-profile',
    component: MyProfile,
  },
  {
    path: 'delivery-address',
    component: DeliveryAddress,
  },

  { 
    path: 'orders', component: OrderHistory 

  },
{ 
  path: '**', redirectTo: '' 
},
  {
    path: '**',
    redirectTo: '',
  },
];
