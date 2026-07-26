import { ORDER_STATUSES, ORDER_STATUS_LABELS, type OrderStatus } from "@/lib/types";

export function StatusStepper({ current }: { current: OrderStatus }) {
  const currentIndex = ORDER_STATUSES.indexOf(current);

  return (
    <ol className="flex items-center w-full">
      {ORDER_STATUSES.map((status, index) => {
        const done = index <= currentIndex;
        const isLast = index === ORDER_STATUSES.length - 1;
        return (
          <li key={status} className="flex items-center flex-1 last:flex-none">
            <div className="flex flex-col items-center gap-2">
              <div
                className={`h-8 w-8 rounded-full flex items-center justify-center text-xs font-semibold ${
                  done ? "bg-brand text-white" : "bg-stone-200 text-stone-500"
                }`}
              >
                {index + 1}
              </div>
              <span
                className={`text-xs font-medium text-center w-20 ${
                  done ? "text-stone-900" : "text-stone-400"
                }`}
              >
                {ORDER_STATUS_LABELS[status]}
              </span>
            </div>
            {!isLast && (
              <div
                className={`flex-1 h-0.5 mx-2 mb-5 ${
                  index < currentIndex ? "bg-brand" : "bg-stone-200"
                }`}
              />
            )}
          </li>
        );
      })}
    </ol>
  );
}
