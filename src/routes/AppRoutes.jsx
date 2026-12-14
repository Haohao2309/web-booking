import { useEffect } from 'react'
import { Link, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import MainLayout from '../components/layout/MainLayout'
import ComingSoon from '../components/ComingSoon'
import PrivateRoute from './PrivateRoute'
import LoginPage from '../features/auth/pages/LoginPage'
import RegisterPage from '../features/auth/pages/RegisterPage'
import ForgotPasswordPage from '../features/auth/pages/ForgotPasswordPage'
import HomePage from '../features/home/pages/HomePage'
import HotelsAdminPage from '../features/admin/pages/HotelsAdminPage'
import RoomTypesAdminPage from '../features/admin/pages/RoomTypesAdminPage'
import RoomsAdminPage from '../features/admin/pages/RoomsAdminPage'
import AccountsAdminPage from '../features/admin/pages/AccountsAdminPage'
import PartnersAdminPage from '../features/admin/pages/PartnersAdminPage'
import BookingListPage from '../features/booking/pages/BookingListPage'
import BookingDetailPage from '../features/booking/pages/BookingDetailPage'
import BookingFormPage from '../features/booking/pages/BookingFormPage'
import PaymentPage from '../features/booking/pages/PaymentPage'
import ReceiptPage from '../features/booking/pages/ReceiptPage'
import VnpayReturnPage from '../features/booking/pages/VnpayReturnPage'
import NotificationsPage from '../features/notifications/pages/NotificationsPage'
import ReceptionPage from '../features/reception/pages/ReceptionPage'
import StaffBookingPage from '../features/reception/pages/StaffBookingPage'
import PaymentDeskPage from '../features/reception/pages/PaymentDeskPage'
import HousekeepingPage from '../features/reception/pages/HousekeepingPage'
import ServicesAdminPage from '../features/admin/pages/ServicesAdminPage'
import SuggestionsAdminPage from '../features/admin/pages/SuggestionsAdminPage'
import AmenitiesAdminPage from '../features/admin/pages/AmenitiesAdminPage'
import AccountPage from '../features/account/pages/AccountPage'
import SearchHotelsPage from '../features/catalog/pages/SearchHotelsPage'
import HotelDetailPage from '../features/catalog/pages/HotelDetailPage'
import DestinationsPage from '../features/catalog/pages/DestinationsPage'
import RoomTypeDetailPage from '../features/catalog/pages/RoomTypeDetailPage'
import ServicesPage from '../features/catalog/pages/ServicesPage'
import ChangePasswordPage from '../features/account/pages/ChangePasswordPage'
import CatalogListPage from '../features/catalog/pages/CatalogListPage'
import { STAFF_ROLES } from '../constants'
import { plannedRoutes } from '../constants/navigation'

// Planned menu entries get a route guarded like the finished feature will be.
function plannedRoute(item) {
  const page = <Route key={item.to} path={item.to.slice(1)} element={<ComingSoon item={item} />} />
  if (item.access === 'public') return page
  return <Route key={item.to} element={<PrivateRoute roles={item.access === 'signed-in' ? undefined : item.access} />}>{page}</Route>
}

// Old single-hotel search links (/rooms?checkIn=…) keep their criteria on the hotel search.
function ToHotels() {
  const { search } = useLocation()
  return <Navigate to={`/hotels${search}`} replace />
}

export default function AppRoutes() {
  const { initialize, ready } = useAuth()
  useEffect(() => { initialize() }, [initialize])
  if (!ready) return <main role="status">Đang khởi tạo phiên…</main>
  return <Routes>
    <Route element={<MainLayout />}>
      <Route index element={<HomePage />} />
      <Route path="login" element={<LoginPage />} />
      <Route path="register" element={<RegisterPage />} />
      <Route path="forgot-password" element={<ForgotPasswordPage />} />
      <Route path="hotels" element={<SearchHotelsPage />} />
      <Route path="hotels/:id" element={<HotelDetailPage />} />
      <Route path="room-types/:id" element={<RoomTypeDetailPage />} />
      <Route path="destinations" element={<DestinationsPage />} />
      {/* Old links from shared URLs land on the hotel search. */}
      <Route path="rooms" element={<ToHotels />} />
      <Route path="rooms/:id" element={<Navigate to="/hotels" replace />} />
      <Route path="services" element={<ServicesPage />} />
      <Route path="suggestions" element={<CatalogListPage kind="suggestions" />} />
      {/* VNPAY redirect target; public because the server checks VNPAY's signature, not a login. */}
      <Route path="payments/vnpay/return" element={<VnpayReturnPage />} />
      <Route element={<PrivateRoute />}><Route path="account" element={<AccountPage />} /><Route path="account/password" element={<ChangePasswordPage />} /></Route>
      <Route element={<PrivateRoute roles={['CUSTOMER']} />}><Route path="bookings" element={<BookingListPage />} /><Route path="book/:roomTypeId" element={<BookingFormPage />} /><Route path="bookings/:id/pay" element={<PaymentPage />} /><Route path="notifications" element={<NotificationsPage />} /></Route>
      <Route element={<PrivateRoute />}><Route path="bookings/:id" element={<BookingDetailPage />} /><Route path="bookings/:id/receipt" element={<ReceiptPage />} /></Route>
      <Route element={<PrivateRoute roles={STAFF_ROLES} />}><Route path="reception" element={<ReceptionPage />} /><Route path="reception/bookings/:id" element={<StaffBookingPage />} /><Route path="reception/payments" element={<PaymentDeskPage />} /><Route path="reception/housekeeping" element={<HousekeepingPage />} /></Route>
      <Route element={<PrivateRoute roles={['ADMIN']} />}>
        <Route path="admin/hotels" element={<HotelsAdminPage />} />
        <Route path="admin/room-types" element={<RoomTypesAdminPage />} />
        <Route path="admin/rooms" element={<RoomsAdminPage />} />
        <Route path="admin/accounts" element={<AccountsAdminPage />} />
        <Route path="admin/partners" element={<PartnersAdminPage />} />
        <Route path="admin/amenities" element={<AmenitiesAdminPage />} />
        <Route path="admin/services" element={<ServicesAdminPage />} />
        <Route path="admin/suggestions" element={<SuggestionsAdminPage />} />
      </Route>
      {plannedRoutes().map(plannedRoute)}
      <Route path="forbidden" element={<section><h1>403 · Không đủ quyền</h1><Link to="/">Về trang chủ</Link></section>} />
      <Route path="*" element={<section><h1>404 · Không tìm thấy trang</h1><Link to="/">Về trang chủ</Link></section>} />
    </Route>
  </Routes>
}
