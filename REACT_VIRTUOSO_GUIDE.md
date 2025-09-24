# React Virtuoso Implementation Guide

## 1. Cài đặt

```bash
npm install react-virtuoso
```

## 2. Import và sử dụng cơ bản

```tsx
import { Virtuoso } from "react-virtuoso";

// Trong component
<Virtuoso
  style={{ height: "400px" }} // Cần thiết lập height cố định
  data={dataArray}
  itemContent={(index, item) => <div key={item.id}>{/* Render item */}</div>}
/>;
```

## 3. Tính năng đã implement trong dự án

### a) Auto scroll to current subtitle

```tsx
const virtuosoRef = useRef<any>(null);

// Scroll đến item hiện tại
virtuosoRef.current.scrollToIndex({
  index: currentIndex,
  align: "center",
  behavior: "smooth",
});
```

### b) Highlight active item

```tsx
className={`... ${
  currentSubtitle === subtitle.id
    ? 'bg-green-700 border border-green-500'
    : 'bg-gray-800 hover:bg-gray-700'
}`}
```

### c) Dynamic content rendering

```tsx
itemContent={(index: number, subtitle: SubtitleType) => (
  <div onClick={() => handleSubtitleClick(subtitle)}>
    {/* Conditional rendering based on display mode */}
    {subtitleDisplayMode === "both" && (
      <div>{subtitle.text}</div>
    )}
    {subtitle.textVi && (
      <div>{subtitle.textVi}</div>
    )}
  </div>
)}
```

## 4. Lợi ích của Virtuoso

### Performance

- Chỉ render các items đang hiển thị trên màn hình
- Tối ưu cho danh sách lớn (hàng nghìn items)
- Smooth scrolling và memory efficient

### Features

- Auto scroll to specific index
- Flexible item sizing
- Responsive design
- TypeScript support

## 5. Configuration options

```tsx
<Virtuoso
  ref={virtuosoRef}
  style={{ height: "100%" }}
  data={dataArray}
  itemContent={renderItem}
  // Optional configurations
  overscan={200} // Render thêm items để smooth scroll
  initialTopMostItemIndex={0} // Vị trí ban đầu
  followOutput="smooth" // Auto scroll khi có item mới
  endReached={() => {}} // Callback khi scroll đến cuối
/>
```

## 6. Best practices

1. **Container Height**: Luôn đặt height cố định cho container
2. **Key Props**: Sử dụng unique key cho mỗi item
3. **Memoization**: Sử dụng React.memo cho complex items
4. **Error Handling**: Check data array trước khi render

## 7. Troubleshooting

### Lỗi thường gặp:

- **Height không đúng**: Đảm bảo container có height cố định
- **TypeScript errors**: Khai báo đúng type cho itemContent function
- **Scroll không smooth**: Kiểm tra CSS transitions

### Performance tips:

- Sử dụng `React.memo` cho itemContent
- Avoid inline functions trong itemContent
- Use callback refs thay vì useRef khi cần thiết
