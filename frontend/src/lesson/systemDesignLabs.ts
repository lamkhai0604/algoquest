import type { Locale } from "../i18n";

type Copy = readonly [english: string, vietnamese: string];
type Route = "a" | "b" | "both" | "returnA" | "returnB" | "none";
type Frame = readonly [
  route: Route,
  amount: number,
  left: Copy,
  right: Copy,
  explanation: Copy,
];
type Scene = {
  title: Copy;
  hub: Copy;
  clients: readonly [Copy, Copy];
  variants: readonly [Copy, Copy];
  frames: readonly [readonly Frame[], readonly Frame[]];
};

export function labText(locale: Locale, value: Copy) {
  return value[locale === "vi" ? 1 : 0];
}

const waiting = ["Waiting", "Đang chờ"] as const;
const approved = ["Approved", "Đã duyệt"] as const;
const delivered = ["Completed", "Đã xử lý"] as const;
const buyerA = ["Buyer A", "Khách A"] as const;
const buyerB = ["Buyer B", "Khách B"] as const;
const readOne = ["Read 1 item", "Đọc: còn 1 món"] as const;
const checkoutStart = [
  "One item remains. Two clients want to buy it.",
  "Chỉ còn một món. Hai khách cùng muốn mua.",
] as const;
const checkoutRead = [
  "Both clients read 1 before either write occurs. A separate read is not a reservation.",
  "Cả hai đều đọc số 1 trước khi có lệnh ghi. Đọc tồn kho không có nghĩa là đã giữ được hàng.",
] as const;

const labs: Readonly<Partial<Record<number, Scene>>> = {
  31: {
    title: ["Two buyers, one item", "Hai người mua món cuối"],
    hub: ["Inventory", "Tồn kho"],
    clients: [buyerA, buyerB],
    variants: [
      ["Separate read and write", "Đọc và ghi tách rời"],
      ["Atomic update", "Cập nhật nguyên tử"],
    ],
    frames: [
      [
        ["none", 1, waiting, waiting, checkoutStart],
        ["both", 1, readOne, readOne, checkoutRead],
        [
          "returnA",
          0,
          approved,
          readOne,
          [
            "A writes 0 and confirms its order.",
            "A ghi tồn kho về 0 và xác nhận đơn.",
          ],
        ],
        [
          "returnB",
          0,
          approved,
          approved,
          [
            "B also writes 0 from its stale read. Two orders were approved for one item.",
            "B cũng ghi 0 dựa trên lần đọc cũ. Hai đơn được duyệt dù chỉ có một món.",
          ],
        ],
      ],
      [
        ["none", 1, waiting, waiting, checkoutStart],
        ["both", 1, readOne, readOne, checkoutRead],
        [
          "returnA",
          0,
          approved,
          waiting,
          [
            "In this run A checks stock and decrements it in one atomic update.",
            "Ở lượt này, A kiểm tra và trừ tồn kho trong cùng một thao tác nguyên tử.",
          ],
        ],
        [
          "returnB",
          0,
          approved,
          ["Sold out", "Hết hàng"],
          [
            "B's conditional update affects zero rows. B gets no order, and stock stays at 0.",
            "Lệnh cập nhật có điều kiện của B không sửa được dòng nào. B không có đơn và tồn kho vẫn là 0.",
          ],
        ],
      ],
    ],
  },
  30: {
    title: ["Cache hit vs. miss", "Cache hit và cache miss"],
    hub: ["Cached items", "Mục trong cache"],
    clients: [
      ["Client", "Máy khách"],
      ["Origin", "Máy chủ gốc"],
    ],
    variants: [
      ["Cold cache", "Cache chưa có dữ liệu"],
      ["Warm cache", "Cache đã có dữ liệu"],
    ],
    frames: [
      [
        [
          "none",
          0,
          waiting,
          ["0 reads", "0 lượt đọc"],
          [
            "The requested key is not in the cache yet.",
            "Khoá cần tìm chưa có trong cache.",
          ],
        ],
        [
          "a",
          0,
          ["Lookup", "Tra cứu"],
          ["0 reads", "0 lượt đọc"],
          [
            "The client requests the key. The service checks its cache first.",
            "Máy khách gửi yêu cầu. Dịch vụ kiểm tra cache trước.",
          ],
        ],
        [
          "returnB",
          0,
          ["Miss", "Cache miss"],
          ["1 read", "1 lượt đọc"],
          [
            "The cache misses. The service reads the value from the origin.",
            "Cache không có dữ liệu, nên dịch vụ đọc giá trị từ nguồn.",
          ],
        ],
        [
          "returnA",
          1,
          delivered,
          ["1 read", "1 lượt đọc"],
          [
            "The service fills the cache and returns the value. This run made one origin read.",
            "Dịch vụ lưu giá trị vào cache rồi trả về. Lượt này đọc nguồn một lần.",
          ],
        ],
      ],
      [
        [
          "none",
          1,
          waiting,
          ["0 reads", "0 lượt đọc"],
          [
            "This run starts with the requested key already cached and unexpired.",
            "Lượt này bắt đầu với khoá đã có trong cache và chưa hết hạn.",
          ],
        ],
        [
          "a",
          1,
          ["Lookup", "Tra cứu"],
          ["0 reads", "0 lượt đọc"],
          [
            "The client requests the same key.",
            "Máy khách yêu cầu cùng một khoá.",
          ],
        ],
        [
          "returnA",
          1,
          ["Hit", "Cache hit"],
          ["0 reads", "0 lượt đọc"],
          [
            "The service finds the cached value and returns it directly.",
            "Dịch vụ tìm thấy giá trị trong cache và trả thẳng về.",
          ],
        ],
        [
          "none",
          1,
          delivered,
          ["0 reads", "0 lượt đọc"],
          [
            "No origin read was needed in this run.",
            "Lượt này không cần đọc từ nguồn.",
          ],
        ],
      ],
    ],
  },
  34: {
    title: ["Queue under a burst", "Hàng đợi gặp tải đột biến"],
    hub: ["Jobs queued", "Việc trong hàng đợi"],
    clients: [
      ["Producer", "Bên gửi"],
      ["Worker", "Worker"],
    ],
    variants: [
      ["No queue limit", "Không giới hạn hàng đợi"],
      ["Capacity: 2 jobs", "Sức chứa: 2 việc"],
    ],
    frames: [
      [
        [
          "none",
          0,
          waiting,
          waiting,
          [
            "The worker processes one job per tick. Four jobs are about to arrive together.",
            "Worker xử lý một việc mỗi nhịp. Bốn việc sắp đến cùng lúc.",
          ],
        ],
        [
          "a",
          4,
          ["4 accepted", "Nhận 4"],
          waiting,
          [
            "All four are queued immediately.",
            "Cả bốn việc được đưa vào hàng đợi.",
          ],
        ],
        [
          "returnB",
          3,
          ["4 accepted", "Nhận 4"],
          ["1 processed", "Xử lý 1"],
          [
            "After one tick, three jobs are still waiting.",
            "Sau một nhịp, ba việc vẫn đang đợi.",
          ],
        ],
        [
          "returnB",
          0,
          ["4 accepted", "Nhận 4"],
          ["4 processed", "Xử lý 4"],
          [
            "Four worker ticks clear the queue. Later jobs in the burst had to wait.",
            "Cần bốn nhịp để xử lý hết. Những việc đến sau trong đợt này phải chờ.",
          ],
        ],
      ],
      [
        [
          "none",
          0,
          waiting,
          waiting,
          [
            "The same four jobs arrive, but the queue can hold only two.",
            "Vẫn có bốn việc đến cùng lúc, nhưng hàng đợi chỉ chứa được hai.",
          ],
        ],
        [
          "a",
          2,
          ["2 accepted · 2 rejected", "Nhận 2 · từ chối 2"],
          waiting,
          [
            "Two jobs are admitted. The producer gets an explicit rejection for the other two; there is no automatic retry in this scene.",
            "Hai việc được nhận. Bên gửi nhận phản hồi từ chối hai việc còn lại; cảnh này không tự thử lại.",
          ],
        ],
        [
          "returnB",
          1,
          ["2 rejected", "Từ chối 2"],
          ["1 processed", "Xử lý 1"],
          [
            "After one tick, one accepted job remains in the queue.",
            "Sau một nhịp, còn một việc đã nhận đang đợi.",
          ],
        ],
        [
          "returnB",
          0,
          ["2 rejected", "Từ chối 2"],
          ["2 processed", "Xử lý 2"],
          [
            "Two ticks clear the accepted work. Less waiting comes at the cost of rejecting excess work.",
            "Hai nhịp xử lý hết phần đã nhận. Chờ ít hơn, đổi lại phải từ chối phần vượt sức chứa.",
          ],
        ],
      ],
    ],
  },
};

export const systemDesignLabFor = (level: number) => labs[level];
