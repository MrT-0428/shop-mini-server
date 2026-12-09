USE shopmini;

INSERT INTO categories (name) VALUES
  ('Thời trang'),
  ('Điện tử'),
  ('Gia dụng'),
  ('Phụ kiện');

INSERT INTO products (name, price, image_url, description, stock, category_id) VALUES
  ('Áo thun basic',       150000, '/images/ao-thun-basic.png',   'Áo thun cotton 100%, form regular, thấm hút mồ hôi tốt.', 12, 1),
  ('Quần jean slim',      420000, '/images/quan-jean-slim.png',  'Quần jean co giãn nhẹ, ống đứng ôm vừa.',                   5, 1),
  ('Tai nghe Bluetooth',  690000, '/images/tai-nghe-bluetooth.png','Tai nghe không dây, pin 20 giờ, kết nối Bluetooth 5.3.',     0, 2),
  ('Bình giữ nhiệt 500ml',185000, '/images/binh-giu-nhiet.png',  'Bình inox 2 lớp, giữ nóng 12 giờ, giữ lạnh 24 giờ.',        20, 3),
  ('Balo laptop 15 inch', 550000, '/images/balo-laptop.png',     'Balo chống sốc cho laptop đến 15,6 inch, nhiều ngăn.',      8, 4),
  ('Chuột không dây',     245000, '/images/chuot-khong-day.png', 'Chuột không dây 2.4 GHz, pin AA dùng khoảng 12 tháng.',     15, 2),
  ('Áo hoodie oversize',  350000, '/images/ao-hoodie.png',       'Áo hoodie nỉ bông dày dặn, form rộng trẻ trung.',           10, 1),
  ('Giày sneaker',        590000, '/images/giay-sneaker.png',    'Giày thể thao đế êm nhẹ, dễ phối đồ hằng ngày.',             7, 1),
  ('Đồng hồ thông minh',  890000, '/images/dong-ho-thong-minh.png','Theo dõi nhịp tim, giấc ngủ, kháng nước IP68.',              6, 2),
  ('Bàn phím cơ',         750000, '/images/ban-phim-co.png',     'Bàn phím cơ switch êm, đèn nền LED nhiều chế độ.',           9, 2),
  ('Đèn bàn LED',         280000, '/images/den-ban-led.png',     'Đèn học chống cận, 3 chế độ ánh sáng bảo vệ mắt.',          15, 3),
  ('Túi tote canvas',     120000, '/images/tui-tote.png',        'Túi vải canvas dày bền, đựng vừa sách vở và laptop.',       20, 4);