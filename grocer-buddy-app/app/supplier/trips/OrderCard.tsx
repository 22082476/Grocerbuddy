// components/OrderCard.tsx
import { User } from "lucide-react";
import { AccentButton } from "@/components/accentButton";
import { Order } from "@/contexts/SupplierContext/SupplierTypes";
import style from "./trips.module.css";

type OrderCardProps = {
  order: Order;
  isPending?: boolean;
  onAccept?: (orderId: number) => void;
  onDecline?: (orderId: number) => void;
};

export const OrderCard = ({ order, isPending, onAccept, onDecline }: OrderCardProps) => {
  return (
    <div className={style.pending_order_card}>
      <div className={style.pending_order_header}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <User size={16} />
            <span>
            Requester: <strong>{order.requester.fullName}</strong> - {order.requester.city}
            </span>
        </div>
        
        {isPending && onAccept && onDecline && (
          <div className={style.pending_order_header_buttons}>
            <AccentButton onClick={() => onAccept(order.orderId)}>Accept</AccentButton>
            <AccentButton onClick={() => onDecline(order.orderId)}>Decline</AccentButton>
          </div>
        )}
      </div>

      <table className={style.pending_order_table}>
        <thead>
          <tr>
            <th style={{ width: '25%' }}>Product</th>
            <th style={{ width: '40%' }}>Description</th>
            <th style={{ width: '15%' }}>Quantity</th>
            <th style={{ width: '20%' }}>Category</th>
          </tr>
        </thead>
        <tbody>
          {order.products.map((product) => (
            <tr key={product.id}>
              <td>{product?.name || "N/A"}</td>
              <td title={product?.description || ""}>{product?.description || "N/A"}</td>
              <td>{product?.quantity || "0"}</td>
              <td>{product?.category || "N/A"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};