/** A receptionist without assigned hotels sees nothing; say why instead of an empty table. */
export default function NoHotels({ hotels }) {
  if (!hotels || hotels.length > 0) return null
  return <p className="notice" role="status">Tài khoản của bạn chưa được phân công khách sạn nào. Liên hệ quản trị viên để được phân công.</p>
}
