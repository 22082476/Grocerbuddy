// components/OrderCard.tsx
import { User } from "lucide-react";
import { AccentButton } from "@/components/accentButton";
import { Order } from "@/contexts/SupplierContext/SupplierTypes";
import { useTranslation } from "react-i18next";
import style from "./trips.module.css";

type OrderCardProps = {
  order: Order;
  isPending?: boolean;
  onAccept?: (orderId: number) => void;
  onDecline?: (orderId: number) => void;
  onCancel?: () => void;
  cancelDisabled?: boolean;
};

export const OrderCard = ({ order, isPending, onAccept, onDecline, onCancel, cancelDisabled }: OrderCardProps) => {
  const { t } = useTranslation();
  return (
    <div className={style.pending_order_card}>
      <div className={style.pending_order_header}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <User size={16} />
            <span>
            {t("Requester")}: <strong>{order.requester.fullName}</strong> - {order.requester.city}
            </span>
        </div>
        
        {isPending && onAccept && onDecline && (
          <div className={style.pending_order_header_buttons}>
            <AccentButton onClick={() => onAccept(order.orderId)}>{t("Accept")}</AccentButton>
            <AccentButton onClick={() => onDecline(order.orderId)}>{t("Decline")}</AccentButton>
          </div>
        )}

        {!isPending && onCancel && (
          <div className={style.pending_order_header_buttons}>
            <button
              type="button"
              className={style.cancel_button}
              onClick={onCancel}
              disabled={cancelDisabled}
            >
              {t("Cancel order")}
            </button>
          </div>
        )}
      </div>

      <table className={style.pending_order_table}>
        <thead>
          <tr>
            <th style={{ width: '25%' }}>{t("Product")}</th>
            <th style={{ width: '40%' }}>{t("Description")}</th>
            <th style={{ width: '15%' }}>{t("Quantity")}</th>
            <th style={{ width: '20%' }}>{t("Category")}</th>
          </tr>
        </thead>
        <tbody>
          {order.products.map((product) => (
            <tr key={product.id}>
              <td>{product?.name || t("N/A")}</td>
              <td title={product?.description || ""}>{product?.description || t("N/A")}</td>
              <td>{product?.quantity || "0"}</td>
              <td>{product?.category ? t(product.category) : t("N/A")}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
