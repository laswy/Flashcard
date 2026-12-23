// 1000 từ ngắn: từ|phiên âm|nghĩa|nhóm
const WORDS = `
Connect|kəˈnekt|Kết nối|P
Earplug|ˈɪrplʌɡ|Nút tai|S
Scope|skoʊp|Phạm vi|O
Attachment|əˈtætʃmənt|File đính kèm|O
Quarantine|ˈkwɔːrəntiːn|Cách ly|Q
Helmet|ˈhelmət|Mũ bảo hiểm|S
Share|ʃer|Chia sẻ|O
Taper|ˈteɪpər|Độ côn|M
Machining|məˈʃiːnɪŋ|Gia công cơ khí|P
Sharp|ʃɑːrp|Sắc bén|M
Submit|səbˈmɪt|Nộp|O
Mass Production|mæs prəˈdʌkʃən|Sản xuất hàng loạt|P
Safety Signage|ˈseɪfti ˈsaɪnɪdʒ|Biển báo an toàn|S
Quality Manual|ˈkwɑːləti ˈmænjuːəl|Sổ tay chất lượng|Q
Temperature|ˈtemprətʃər|Nhiệt độ|M
Full|fʊl|Đầy|M
Variance|ˈveriəns|Độ lệch|F
Remote Audit|rɪˈmoʊt ˈɔːdɪt|Đánh giá từ xa|Q
Reply All|rɪˈplaɪ ɔːl|Trả lời tất cả|O
Proactive|ˌproʊˈæktɪv|Chủ động|O
Closing Meeting|ˈkloʊzɪŋ ˈmiːtɪŋ|Họp kết thúc đánh giá|Q
Limit|ˈlɪmət|Giới hạn|Q
Promotion|prəˈmoʊʃən|Thăng chức|O
Variable|ˈveriəbəl|Đặc tính định lượng|Q
Target Cost|ˈtɑːrɡɪt kɔːst|Chi phí mục tiêu|F
Gas|ɡæs|Khí ga|M
Director|dəˈrektər|Giám đốc|O
Motion Waste|ˈmoʊʃən weɪst|Lãng phí thao tác|P
Tight|taɪt|Chặt|Q
Cloth|klɔːθ|Khăn lau|P
Safety Training|ˈseɪfti ˈtreɪnɪŋ|Đào tạo an toàn|S
Carton|ˈkɑːrtən|Thùng giấy|L
Vendor|ˈvendər|Người bán|L
Dimension|dɪˈmenʃən|Kích thước|M
Soft|sɔːft|Mềm|M
Attribute Data|ˈætrɪbjuːt ˈdeɪtə|Dữ liệu thuộc tính|Q
Roadmap|ˈroʊdmæp|Lộ trình|O
Flat|flæt|Phẳng|M
Force|fɔːrs|Lực|M
Loss|lɔːs|Thua lỗ|F
Lot Number|lɑːt ˈnʌmbər|Số lô|M
Loosen|ˈluːsən|Nới lỏng|P
Injury|ˈɪndʒəri|Chấn thương|S
Database|ˈdeɪtəbeɪs|Cơ sở dữ liệu|O
Hook|hʊk|Cái móc|M
First Aid|fɜːrst eɪd|Sơ cứu|S
Agenda Item|əˈdʒendə ˈaɪtəm|Mục cuộc họp|O
Training Plan|ˈtreɪnɪŋ plæn|Kế hoạch đào tạo|O
Note|noʊt|Ghi chú|O
Warning|ˈwɔːrnɪŋ|Cảnh báo|S
Consolidation|kənˌsɑːləˈdeɪʃən|Gom hàng|L
Supervisor|ˈsuːpərvaɪzər|Giám sát viên|P
Bill|bɪl|Hóa đơn thanh toán|F
Repair|rɪˈper|Sửa chữa|P
Action Plan|ˈækʃən plæn|Kế hoạch hành động|Q
Payback Period|ˈpeɪbæk ˈpɪriəd|Thời gian hoàn vốn|F
Weld Inspection|weld ɪnˈspekʃən|Kiểm tra mối hàn|M
Mock Audit|mɑːk ˈɔːdɪt|Đánh giá thử|Q
Joint|dʒɔɪnt|Mối nối|M
Tap|tæp|Mũi ta rô|M
Hole Pattern|hoʊl ˈpætərn|Sơ đồ lỗ|M
Priority|praɪˈɔːrəti|Ưu tiên|O
Quick|kwɪk|Nhanh|P
Workload|ˈwɜːrkloʊd|Khối lượng công việc|P
Tariff|ˈtærɪf|Thuế quan|F
Cost Variance|kɔːst ˈveriəns|Sai lệch chi phí|F
Gantt Chart|ɡænt tʃɑːrt|Biểu đồ Gantt|Q
Sorting|ˈsɔːrtɪŋ|Sàng lọc|Q
Cargo Insurance|ˈkɑːrɡoʊ ɪnˈʃʊrəns|Bảo hiểm hàng hóa|L
Cause|kɔːz|Nguyên nhân|Q
Pallet|ˈpælət|Tấm kê hàng|L
Mask|mæsk|Khẩu trang|S
Experience|ɪkˈspɪriəns|Kinh nghiệm|O
Volume|ˈvɑːljuːm|Thể tích|M
Improvement|ɪmˈpruːvmənt|Cải tiến|Q
Boundary Sample|ˈbaʊndəri ˈsæmpəl|Mẫu giới hạn|Q
Visitor|ˈvɪzɪtər|Khách tham quan|O
Waiting Waste|ˈweɪtɪŋ weɪst|Lãng phí chờ đợi|P
Supplier|səˈplaɪər|Nhà cung cấp|L
Run Chart|rʌn tʃɑːrt|Biểu đồ xu hướng|Q
Incident Report|ˈɪnsədənt rɪˈpɔːrt|Báo cáo sự cố|S
Heat|hiːt|Nhiệt|M
Baseline|ˈbeɪslaɪn|Giá trị cơ sở|Q
Pin|pɪn|Chốt|M
Interested Party|ˈɪntrəstɪd ˈpɑːrti|Bên quan tâm|Q
Phone|foʊn|Điện thoại|O
Burr|bɜːr|Ba via|Q
Vibration|vaɪˈbreɪʃən|Rung động|M
Review|rɪˈvjuː|Xem xét|O
Cutter|ˈkʌtər|Dao cắt|M
Pilot Run|ˈpaɪlət rʌn|Chạy thử nghiệm|M
Major Defect|ˈmeɪdʒər ˈdiːfekt|Lỗi lớn|Q
Trial Assembly|ˈtraɪəl əˈsembli|Lắp ráp thử nghiệm|M
Sprocket|ˈsprɑːkət|Đĩa xích|M
Panel|ˈpænəl|Bảng điện|M
Oscillation|ˌɑːsəˈleɪʃən|Dao động|M
Price Validity|praɪs vəˈlɪdɪti|Hạn hiệu lực giá|L
Spring|sprɪŋ|Lò xo|M
Clamp|klæmp|Kẹp|M
Wrench|rentʃ|Cờ lê|M
Operator Error|ˈɑːpəreɪtər ˈerər|Lỗi thao tác|P
Chemical|ˈkemɪkəl|Hóa chất|S
Vise|vaɪs|Ê tô|M
Turnover|ˈtɜːrnoʊvər|Tỷ lệ nghỉ việc|O
Map|mæp|Bản đồ|O
Deliverable|dɪˈlɪvərəbəl|Sản phẩm bàn giao|O
Reply|rɪˈplaɪ|Trả lời|O
Workshop|ˈwɜːrkʃɑːp|Xưởng|P
Coolant|ˈkuːlənt|Dung dịch làm mát|M
Pen|pen|Cây bút|O
Surface Finish|ˈsɜːrfəs ˈfɪnɪʃ|Độ nhám bề mặt|M
Reschedule|riˈskedʒuːl|Dời lịch|O
Airfreight|ˈerfreɪt|Vận chuyển hàng không|L
Weak|wiːk|Yếu|M
Export|ˈekspɔːrt|Xuất khẩu|L
Fixed Cost|fɪkst kɔːst|Chi phí cố định|F
Clause|klɔːz|Điều khoản|O
Rate|reɪt|Tỷ lệ|Q
Vendor Rating|ˈvendər ˈreɪtɪŋ|Đánh giá nhà cung cấp|L
Bend|bend|Uốn cong|P
Danger|ˈdeɪndʒər|Nguy hiểm|S
Cycle Time|ˈsaɪkəl taɪm|Thời gian chu kỳ|P
Warehouse|ˈwerhaʊs|Kho hàng|L
Welding|ˈweldɪŋ|Hàn|P
Turbine|ˈtɜːrbaɪn|Tua-bin|M
Deadline|ˈdedlaɪn|Hạn chót|O
Loan|loʊn|Khoản vay|F
Effectiveness|ɪˈfektɪvnəs|Hiệu lực|Q
Sample|ˈsæmpəl|Mẫu|Q
Training|ˈtreɪnɪŋ|Đào tạo|O
Penalty Clause|ˈpenəlti klɔːz|Điều khoản phạt|L
Wall|wɔːl|Tường|P
Yield|jiːld|Tỷ lệ đạt|Q
Install|ɪnˈstɔːl|Lắp đặt|P
Packing List|ˈpækɪŋ lɪst|Danh sách đóng gói|L
Evaluation|ɪˌvæljuːˈeɪʃən|Đánh giá|O
Tally Sheet|ˈtæli ʃiːt|Phiếu kiểm đếm lỗi|Q
Golden Sample|ˈɡoʊldən ˈsæmpəl|Mẫu chuẩn|Q
Message|ˈmesɪdʒ|Tin nhắn|O
Blind Test|blaɪnd test|Thử nghiệm mù|Q
Promise|ˈprɑːməs|Lời hứa|O
Shift|ʃɪft|Ca làm việc|P
Colleague|ˈkɑːliɡ|Đồng nghiệp|O
Deposit|dɪˈpɑːzɪt|Tiền đặt cọc|F
Hub|hʌb|Trung tâm phân phối|L
Break|breɪk|Giờ nghỉ|P
Cover|ˈkʌvər|Nắp đậy|M
Ear Protection|ɪr prəˈtekʃən|Bảo vệ thính giác|S
Cut|kʌt|Cắt|P
Upgrade|ˈʌpɡreɪd|Nâng cấp|O
Bracket|ˈbrækɪt|Giá đỡ|M
Pain Point|peɪn pɔɪnt|Điểm khó khăn|O
Machine|məˈʃiːn|Máy móc|M
Surface|ˈsɜːrfəs|Bề mặt|M
Cost|kɔːst|Chi phí|F
Milk Run|mɪlk rʌn|Tuyến thu gom hàng|L
Client|ˈklaɪənt|Khách hàng dịch vụ|L
Clearance|ˈklɪrəns|Khe hở|M
Transit Time|ˈtrænzɪt taɪm|Thời gian vận chuyển|L
Scrap|skræp|Phế phẩm|Q
Near Miss|nɪr mɪs|Suýt tai nạn|S
Plan|plæn|Kế hoạch|O
Audit Report|ˈɔːdɪt rɪˈpɔːrt|Báo cáo đánh giá|Q
Tracking|ˈtrækɪŋ|Theo dõi lô hàng|L
Motor|ˈmoʊtər|Động cơ|M
Housing|ˈhaʊzɪŋ|Vỏ|M
Claim|kleɪm|Khiếu nại|Q
Torque Wrench|tɔːrk rentʃ|Cờ-lê lực|M
Consensus|kənˈsensəs|Đồng thuận|O
Rivet|ˈrɪvət|Đinh tán|M
Tangible Result|ˈtændʒəbəl rɪˈzʌlt|Kết quả hữu hình|Q
Demand|dɪˈmænd|Nhu cầu|L
Eye Protection|aɪ prəˈtekʃən|Bảo vệ mắt|S
Supply|səˈplaɪ|Nguồn cung|L
Radius|ˈreɪdiəs|Bán kính|M
Failure|ˈfeɪljər|Hỏng hóc|Q
Approve|əˈpruːv|Phê chuẩn|O
Lean|liːn|Sản xuất tinh gọn|P
Defect|ˈdiːfekt|Khuyết tật|Q
Lunch|lʌntʃ|Bữa trưa|O
Dirty|ˈdɜːrti|Bẩn|M
Avoid|əˈvɔɪd|Tránh|O
Adjust|əˈdʒʌst|Điều chỉnh|P
Warranty Claim|ˈwɔːrənti kleɪm|Khiếu nại bảo hành|Q
Lead Auditor|liːd ˈɔːdɪtər|Trưởng đoàn đánh giá|Q
Freight|freɪt|Cước vận tải|L
Line|laɪn|Dây chuyền|P
Gap Analysis|ɡæp əˈnælɪsɪs|Phân tích khoảng cách|Q
Permit|ˈpɜːrmɪt|Giấy phép|S
Control Chart|kənˈtroʊl tʃɑːrt|Biểu đồ kiểm soát|Q
Tighten|ˈtaɪtən|Siết chặt|P
Drum|drʌm|Thùng phuy|L
Server|ˈsɜːrvər|Máy chủ|O
Trial Run|ˈtraɪəl rʌn|Chạy thử|P
Customer Focus|ˈkʌstəmər ˈfoʊkɪs|Định hướng khách hàng|Q
Conference call|ˈkɑːnfərəns kɔːl|Cuộc họp điện thoại|O
Cylinder|ˈsɪlɪndər|Xi lanh|M
Meter|ˈmiːtər|Đồng hồ đo|M
Caliper|ˈkæləpər|Thước cặp|M
Lathe|leɪð|Máy tiện|M
Quorum|ˈkwɔːrəm|Số người họp tối thiểu|O
Carbon Neutral|ˈkɑːrbən ˈnuːtrəl|Trung hòa carbon|S
Report|rɪˈpɔːrt|Báo cáo|Q
Opinion|əˈpɪnjən|Ý kiến|O
Shaft|ʃæft|Trục|M
Missing|ˈmɪsɪŋ|Bị thiếu|Q
Laser|ˈleɪzər|Tia laze|M
Rust|rʌst|Gỉ sét|Q
Staff|stæf|Nhân viên|O
Discussion|dɪˈskʌʃən|Thảo luận|O
Fixture|ˈfɪkstʃər|Đồ gá gia công|P
Part Number|pɑːrt ˈnʌmbər|Số hiệu chi tiết|M
Forklift Safety|ˈfɔːrklɪft ˈseɪfti|An toàn xe nâng|S
Sales|seɪlz|Doanh số|L
Topic|ˈtɑːpɪk|Chủ đề|O
Confidential|ˌkɑːnfəˈdenʃəl|Bảo mật|O
Minutes|ˈmɪnɪts|Biên bản cuộc họp|O
Ruler|ˈruːlər|Thước kẻ|M
Average|ˈævərɪdʒ|Trung bình|Q
Explain|ɪkˈspleɪn|Giải thích|O
Minor Defect|ˈmaɪnər ˈdiːfekt|Lỗi nhỏ|Q
Voltage|ˈvoʊltɪdʒ|Điện áp|M
Estimate|ˈestɪmət|Bản ước tính|F
Issue|ˈɪʃuː|Vấn đề phát sinh|Q
Idea|aɪˈdiːə|Ý tưởng|O
Badge|bædʒ|Thẻ nhân viên|S
Zero Defect|ˈzɪroʊ ˈdiːfekt|Không có lỗi|Q
Strong|strɔːŋ|Chắc khỏe|M
Stakeholder|ˈsteɪkhoʊldər|Bên liên quan|O
Hazard|ˈhæzərd|Mối nguy|S
Level|ˈlevəl|Mức|Q
Nonconformity|ˌnɑːnkənˈfɔːrməti|Sự không phù hợp|Q
Fire Safety|ˈfaɪər ˈseɪfti|An toàn phòng cháy|S
Escalation|ˌeskəˈleɪʃən|Báo lên cấp trên|O
Stamping|ˈstæmpɪŋ|Dập tấm|P
Repeat Complaint|rɪˈpiːt kəmˈpleɪnt|Khiếu nại lặp lại|Q
Solution|səˈluːʃən|Cách giải quyết|Q
Consignment|kənˈsaɪnmənt|Lô hàng ký gửi|L
Salary|ˈsæləri|Tiền lương|F
Reduce|rɪˈduːs|Giảm bớt|O
Account|əˈkaʊnt|Tài khoản|F
Quality Alert|ˈkwɑːləti əˈlɜːrt|Cảnh báo chất lượng|Q
Shelf|ʃelf|Kệ|L
Heater|ˈhiːtər|Máy sưởi|M
Available|əˈveɪləbəl|Có sẵn|O
Summary|ˈsʌməri|Tóm tắt|O
Press|pres|Máy ép|M
Lid|lɪd|Nắp hộp|M
Shape|ʃeɪp|Hình dạng|M
Count|kaʊnt|Đếm|O
Certification|ˌsɜːrtɪfɪˈkeɪʃən|Chứng nhận|Q
Single Source|ˈsɪŋɡəl sɔːrs|Nguồn cung duy nhất|L
Check|tʃek|Kiểm tra lại|Q
Follow-up Audit|ˈfɑːloʊ ʌp ˈɔːdɪt|Đánh giá theo dõi|Q
Variation|ˌveriˈeɪʃən|Sự biến động|Q
Square|skwer|Vuông|M
Crate|kreɪt|Thùng gỗ|L
Acceptance|ækˈseptəns|Chấp thuận|Q
Sheet|ʃiːt|Tấm mỏng|M
Forging|ˈfɔːrdʒɪŋ|Rèn|P
Meeting|ˈmiːtɪŋ|Cuộc họp|O
Attach|əˈtætʃ|Gắn vào|P
Battery|ˈbætəri|Pin|M
Electrode|ɪˈlektroʊd|Điện cực|M
Die|daɪ|Khuôn dập|M
Presentation|ˌprezənˈteɪʃən|Bài thuyết trình|O
Empty|ˈempti|Trống rỗng|M
Line Stop|laɪn stɑːp|Dừng dây chuyền|P
Backup|ˈbækʌp|Sao lưu dữ liệu|O
Gear|ɡɪr|Bánh răng|M
Oven|ˈʌvən|Lò sấy|M
Observation|ˌɑːbzərˈveɪʃən|Nhận xét|Q
Urgent|ˈɜːrdʒənt|Khẩn cấp|O
Drawing|ˈdrɔːɪŋ|Bản vẽ|M
Supermarket|ˈsuːpərmɑːrkɪt|Kho trung gian|P
Scatter Diagram|ˈskætər ˈdaɪəɡræm|Biểu đồ phân tán|Q
Tensile Strength|ˈtensəl streŋθ|Độ bền kéo|M
Pliers|ˈplaɪərz|Kìm|M
Action|ˈækʃən|Hành động|Q
Concession|kənˈseʃən|Đặc miễn|Q
Probe|proʊb|Đầu dò|M
Increase|ɪnˈkriːs|Tăng lên|O
Lead Time|liːd taɪm|Thời gian giao hàng|L
Steel|stiːl|Thép|M
Software|ˈsɔːftwer|Phần mềm|O
Disposition|ˌdɪspəˈzɪʃən|Cách xử lý|Q
Roof|ruːf|Mái nhà|P
Chuck|tʃʌk|Mâm cặp|M
Produce|prəˈduːs|Sản xuất|L
Commitment|kəˈmɪtmənt|Cam kết|O
Bushing|ˈbʊʃɪŋ|Bạc lót trục|M
Rack|ræk|Giá kệ|L
Sigma Level|ˈsɪɡmə ˈlevəl|Mức độ Sigma|Q
Gasket|ˈɡæskət|Gioăng|M
Resolution|ˌrezəˈluːʃən|Giải pháp|O
Wet|wet|Ướt|M
Clarify|ˈklærɪfaɪ|Làm rõ|O
Capacity|kəˈpæsɪti|Năng lực|O
Assembly Drawing|əˈsembli ˈdrɔːɪŋ|Bản vẽ lắp ráp|M
Goodwill Gesture|ˌɡʊdˈwɪl ˈdʒestʃər|Cử chỉ thiện chí|Q
Agreement|əˈɡriːmənt|Thỏa thuận|O
Collaborate|kəˈlæbəreɪt|Hợp tác|O
Network|ˈnetwɜːrk|Mạng máy tính|O
Entrance|ˈentrəns|Lối vào|P
Collar|ˈkɑːlər|Vòng định vị|M
Process Audit|ˈprɑːses ˈɔːdɪt|Đánh giá quy trình|Q
Lock|lɑːk|Ổ khóa|S
Reason|ˈriːzən|Lý do|Q
Quarantine Area|ˈkwɔːrəntiːn ˈeriə|Khu vực cách ly|Q
Broken|ˈbroʊkən|Bị hỏng|Q
Team|tiːm|Nhóm|O
Protect|prəˈtekt|Bảo vệ|O
Worker|ˈwɜːrkər|Công nhân|P
Manager|ˈmænɪdʒər|Quản lý|O
Specification|ˌspesɪfɪˈkeɪʃən|Thông số kỹ thuật|Q
Variable Cost|ˈveriəbəl kɔːst|Chi phí biến đổi|F
Rope|roʊp|Dây thừng|M
Crane|kreɪn|Cần cẩu|M
Cancel|ˈkænsəl|Hủy bỏ|O
Guard|ɡɑːrd|Tấm chắn|S
Slow|sloʊ|Chậm|P
Washer|ˈwɑːʃər|Vòng đệm|M
Prevent|prɪˈvent|Ngăn ngừa|O
Best Practice|best ˈpræktɪs|Thực tiễn tốt nhất|O
Kanban|ˈkɑːnbɑːn|Thẻ Kanban|P
Method|ˈmeθəd|Phương pháp|Q
First Article|fɜːrst ˈɑːrtɪkəl|Mẫu đầu tiên|P
Scanner|ˈskænər|Máy quét|M
Clock|klɑːk|Đồng hồ|O
Monitoring|ˈmɑːnətərɪŋ|Theo dõi|Q
Clarification|ˌklærɪfɪˈkeɪʃən|Làm rõ|O
Batch Record|bætʃ ˈrekərd|Hồ sơ lô sản xuất|P
Elaborate|ɪˈlæbəreɪt|Trình bày chi tiết hơn|O
Dual Source|ˈduːəl sɔːrs|Hai nguồn cung|L
Parcel|ˈpɑːrsəl|Bưu kiện|L
Document|ˈdɑːkjəment|Tài liệu|Q
Water|ˈwɔːtər|Nước|M
Volume Discount|ˈvɑːljuːm ˈdɪskaʊnt|Chiết khấu số lượng|L
Mix|mɪks|Trộn|P
Screw|skruː|Vít|M
Company|ˈkʌmpəni|Công ty|L
Safety Audit|ˈseɪfti ˈɔːdɪt|Đánh giá an toàn|S
Fire|ˈfaɪər|Lửa|S
Roster|ˈrɑːstər|Lịch làm việc|O
Debt|det|Khoản nợ|F
Tax|tæks|Thuế|F
Inspection|ɪnˈspekʃən|Kiểm tra|Q
Absenteeism|ˌæbsənˈtiːɪzəm|Tỷ lệ vắng mặt|O
Data|ˈdeɪtə|Dữ liệu|Q
Proposal|prəˈpoʊzəl|Đề xuất|O
Label|ˈleɪbəl|Nhãn dán|L
Heat Treatment|hiːt ˈtriːtmənt|Nhiệt luyện|M
Spill|spɪl|Tràn đổ|S
Trash|træʃ|Rác|S
Agenda|əˈdʒendə|Lịch họp|O
Risk Assessment|rɪsk əˈsesmənt|Đánh giá rủi ro|Q
Impact Analysis|ˈɪmpækt əˈnælɪsɪs|Phân tích tác động|Q
Container|kənˈteɪnər|Công-ten-nơ|L
Weld|weld|Mối hàn|M
Waiver|ˈweɪvər|Miễn trừ|Q
Form|fɔːrm|Biểu mẫu|Q
Normal|ˈnɔːrməl|Bình thường|Q
Emergency|ɪˈmɜːrdʒənsi|Tình huống khẩn cấp|S
Iteration|ˌɪtəˈreɪʃən|Lần lặp|M
Hot Work|hɑːt wɜːrk|Công việc sinh nhiệt|S
Acid|ˈæsɪd|Axit|S
Task|tæsk|Nhiệm vụ|O
Depth|depθ|Chiều sâu|M
Length|leŋθ|Chiều dài|M
Lessons Learned|ˈlesənz lɜːrnd|Bài học kinh nghiệm|Q
Thin|θɪn|Mỏng|M
Calibration|ˌkæləˈbreɪʃən|Hiệu chuẩn|Q
Build|bɪld|Xây dựng|P
Wire|ˈwaɪər|Dây điện|M
Grounding|ˈɡraʊndɪŋ|Tiếp đất|S
Close|kloʊz|Đóng|P
Email|ˈiːmeɪl|Thư điện tử|O
Buyer|ˈbaɪər|Người mua|L
Diameter|daɪˈæmətər|Đường kính|M
Gap Assessment|ɡæp əˈsesmənt|Đánh giá khoảng cách|Q
Hammer|ˈhæmər|Búa|M
Work Instruction|wɜːrk ɪnˈstrʌkʃən|Hướng dẫn công việc|Q
Blade|bleɪd|Lưỡi dao|M
Sampling|ˈsæmplɪŋ|Lấy mẫu|Q
System|ˈsɪstəm|Hệ thống|M
Product|ˈprɑːdəkt|Sản phẩm|M
Protocol|ˈproʊtəkɑːl|Quy trình|O
Tube Cutter|tuːb ˈkʌtər|Dao cắt ống|M
Support|səˈpɔːrt|Hỗ trợ|O
Price|praɪs|Giá|F
Depreciation|dɪˌpriːʃiˈeɪʃən|Khấu hao|F
Incentive|ɪnˈsentɪv|Khuyến khích|O
Waste|weɪst|Chất thải|S
Stain|steɪn|Vết bẩn|Q
Dock|dɑːk|Bến bốc dỡ|L
Loose|luːs|Lỏng|Q
Improve|ɪmˈpruːv|Cải thiện|O
Master Schedule|ˈmæstər ˈskedʒuːl|Kế hoạch sản xuất chính|P
Mistake|mɪˈsteɪk|Sai sót|Q
Shift Leader|ʃɪft ˈliːdər|Trưởng ca|P
Welfare|ˈwelfer|Phúc lợi|O
Purchase Order|ˈpɜːrtʃəs ˈɔːrdər|Đơn đặt hàng|L
Revenue|ˈrevənuː|Doanh thu|F
Solve|sɑːlv|Giải quyết|O
Material|məˈtɪriəl|Vật liệu|M
Data Migration|ˈdeɪtə maɪˈɡreɪʃən|Di chuyển dữ liệu|O
Iron|ˈaɪərn|Sắt|M
Night Shift|naɪt ʃɪft|Ca đêm|O
Investigation|ˌɪnˌvestəˈɡeɪʃən|Điều tra|Q
Power|ˈpaʊər|Nguồn điện|M
Efficiency|ɪˈfɪʃənsi|Hiệu suất|O
Thread|θred|Ren|M
Impartiality|ɪmˌpɑːrʃiˈæləti|Tính khách quan|Q
Industrial Waste|ɪnˈdʌstriəl weɪst|Chất thải công nghiệp|S
Countermeasure|ˈkaʊntərmeʒər|Biện pháp đối phó|Q
Accept|ækˈsept|Chấp nhận|O
Second Source|ˈsekənd sɔːrs|Nguồn cung thứ hai|L
Fuse|fjuːz|Cầu chì|M
Uniform|ˈjuːnəfɔːrm|Đồng phục|S
Ventilation|ˌventəˈleɪʃən|Thông gió|S
Leader|ˈliːdər|Trưởng nhóm|O
Budget|ˈbʌdʒɪt|Ngân sách|F
Container Seal|kənˈteɪnər siːl|Niêm phong container|L
Outgoing Quality|ˈaʊtɡoʊɪŋ ˈkwɑːləti|Chất lượng hàng xuất|Q
Surveillance|sərˈveɪləns|Giám sát|Q
Steam|stiːm|Hơi nước|M
Process Approach|ˈprɑːses əˈproʊtʃ|Tiếp cận theo quá trình|Q
Inventory|ˈɪnvəntɔːri|Tồn kho|P
Paint|peɪnt|Sơn|M
Benchmark|ˈbentʃmɑːrk|Mốc so sánh|Q
Turn|tɜːrn|Xoay|P
Dispatch|dɪˈspætʃ|Xuất hàng|P
Hard Hat|hɑːrd hæt|Mũ bảo hộ|S
Office|ˈɔːfɪs|Văn phòng|P
Grease|ɡriːs|Mỡ bôi trơn|M
Payment|ˈpeɪmənt|Thanh toán|F
Auditor|ˈɔːdɪtər|Chuyên viên đánh giá|Q
Hoist|hɔɪst|Pa lăng|M
Market|ˈmɑːrkɪt|Thị trường|L
Evidence|ˈevɪdəns|Bằng chứng|Q
Scratch|skrætʃ|Vết xước|Q
Random Sampling|ˈrændəm ˈsæmplɪŋ|Lấy mẫu ngẫu nhiên|Q
Audit Evidence|ˈɔːdɪt ˈevɪdəns|Bằng chứng đánh giá|Q
Check Sheet|tʃek ʃiːt|Phiếu kiểm tra|Q
Discount|ˈdɪskaʊnt|Chiết khấu|F
Access|ˈækses|Quyền truy cập|O
Rubber|ˈrʌbər|Cao su|M
Press Fit|pres fɪt|Lắp ép|M
Test|test|Thử nghiệm|Q
Re-inspection|riː ɪnˈspekʃən|Kiểm tra lại|Q
Target|ˈtɑːrɡɪt|Chỉ tiêu|O
Radar Chart|ˈreɪdɑːr tʃɑːrt|Biểu đồ radar|Q
Grind|ɡraɪnd|Mài|P
Amount|əˈmaʊnt|Số lượng|Q
Delay|dɪˈleɪ|Chậm trễ|O
Spare Part|sper pɑːrt|Phụ tùng|M
Downtime|ˈdaʊntaɪm|Thời gian dừng máy|P
Thickness|ˈθɪknəs|Độ dày|M
Humidity|hjuːˈmɪdəti|Độ ẩm|M
Feedback|ˈfiːdbæk|Phản hồi|O
Center|ˈsentər|Tâm|M
Goggles|ˈɡɑːɡəlz|Kính bảo hộ|S
Letter|ˈletər|Lá thư|O
Hold Tag|hoʊld tæɡ|Thẻ tạm giữ|Q
Service|ˈsɜːrvɪs|Dịch vụ|P
Probation|proʊˈbeɪʃən|Thử việc|O
Liquidity|lɪˈkwɪdɪti|Tính thanh khoản|F
Operator|ˈɑːpəreɪtər|Người vận hành|P
Early|ˈɜːrli|Sớm|O
Interim Action|ˈɪntərɪm ˈækʃən|Hành động tạm thời|Q
Audit Finding|ˈɔːdɪt ˈfaɪndɪŋ|Phát hiện đánh giá|Q
Pressure|ˈpreʃər|Áp suất|M
Receive|rɪˈsiːv|Nhận|L
Air|er|Không khí|M
Audit Criteria|ˈɔːdɪt kraɪˈtɪriə|Chuẩn mực đánh giá|Q
Hardness|ˈhɑːrdnəs|Độ cứng|M
Backup Supplier|ˈbækʌp səˈplaɪər|Nhà cung cấp dự phòng|L
Furnace|ˈfɜːrnəs|Lò nung|M
Wrap-up|ræp ʌp|Tổng kết|O
Pareto Chart|pəˈreɪtoʊ tʃɑːrt|Biểu đồ Pareto|Q
Factory|ˈfæktəri|Nhà máy|P
Ready|ˈredi|Sẵn sàng|O
Door|dɔːr|Cửa|M
Response Time|rɪˈspɑːns taɪm|Thời gian phản hồi|Q
Audit Checklist|ˈɔːdɪt ˈtʃeklɪst|Bảng kiểm tra đánh giá|Q
Schematic|skɪˈmætɪk|Sơ đồ mạch|M
Audit Schedule|ˈɔːdɪt ˈskedʒuːl|Lịch trình đánh giá|Q
Safety Stock|ˈseɪfti stɑːk|Tồn kho an toàn|L
Generator|ˈdʒenəreɪtər|Máy phát điện|M
Component|kəmˈpoʊnənt|Linh kiện|M
Effect|ɪˈfekt|Ảnh hưởng|Q
Height|haɪt|Chiều cao|M
Groove|ɡruːv|Rãnh vòng|M
Metal|ˈmetəl|Kim loại|M
Warranty|ˈwɔːrənti|Bảo hành|P
Best regards|best rɪˈɡɑːrdz|Trân trọng|O
Payroll|ˈpeɪroʊl|Bảng lương|O
Quantity|ˈkwɑːntəti|Số lượng hàng|Q
Cool|kuːl|Làm nguội|P
Draft Angle|dræft ˈæŋɡəl|Góc thoát khuôn|M
Scrap Rate|skræp reɪt|Tỷ lệ phế phẩm|P
Replenishment|rɪˈplenɪʃmənt|Bổ sung hàng|L
Belt|belt|Dây đai|M
Drawing Revision|ˈdrɔːɪŋ riˈvɪʒən|Sửa đổi bản vẽ|M
Wage|weɪdʒ|Tiền công|F
Drill|drɪl|Máy khoan|M
Damaged|ˈdæmɪdʒd|Hư hại|Q
Company Policy|ˈkʌmpəni ˈpɑːləsi|Chính sách công ty|O
Noise|nɔɪz|Tiếng ồn|M
Decision log|dɪˈsɪʒən lɔːɡ|Nhật ký quyết định|O
Rod|rɑːd|Thanh tròn|M
Failure Mode|ˈfeɪljər moʊd|Dạng hỏng|Q
Safety|ˈseɪfti|An toàn|S
Remove|rɪˈmuːv|Tháo ra|P
Smooth|smuːð|Nhẵn|M
Push|pʊʃ|Đẩy|P
Setup Reduction|ˈsetʌp rəˈdʌkʃən|Giảm thời gian cài đặt|P
Timer|ˈtaɪmər|Bộ hẹn giờ|P
Crack|kræk|Vết nứt|Q
Future State|ˈfjuːtʃər steɪt|Trạng thái mục tiêu|P
Flowchart|ˈfloʊtʃɑːrt|Lưu đồ quy trình|Q
Toolbox Talk|ˈtuːlbɑːks tɔːk|Họp an toàn ngắn|S
Skills Matrix|skɪlz ˈmeɪtrɪks|Ma trận kỹ năng|O
Transparency|trænˈsperənsi|Sự minh bạch|O
Profit Margin|ˈprɑːfɪt ˈmɑːrdʒən|Biên lợi nhuận|F
Spillage|ˈspɪlɪdʒ|Tràn đổ hóa chất|S
Traceability|ˌtreɪsəˈbɪlɪti|Truy xuất nguồn gốc|Q
Technician|tekˈnɪʃən|Kỹ thuật viên|P
Bank|bæŋk|Ngân hàng|F
Cost Saving|kɔːst ˈseɪvɪŋ|Tiết kiệm chi phí|F
Refund|ˈriːfʌnd|Hoàn tiền|F
Charger|ˈtʃɑːrdʒər|Bộ sạc|M
Shift Report|ʃɪft rɪˈpɔːrt|Báo cáo ca|P
Brand|brænd|Thương hiệu|L
Good point|ɡʊd pɔɪnt|Ý kiến hay|O
Cycle Count|ˈsaɪkəl kaʊnt|Kiểm kê luân phiên|P
Pull|pʊl|Kéo|P
Material Cost|məˈtɪriəl kɔːst|Chi phí vật liệu|F
Design Intent|dɪˈzaɪn ɪnˈtent|Ý định thiết kế|M
Department|dɪˈpɑːrtmənt|Phòng ban|L
Saving|ˈseɪvɪŋ|Tiết kiệm|F
Screen|skriːn|Màn hình|M
Job Posting|dʒɑːb ˈpoʊstɪŋ|Đăng tuyển dụng|O
Open|ˈoʊpən|Mở|P
Harness|ˈhɑːrnɪs|Dây đai an toàn|S
Trainee|ˌtreɪˈniː|Thực tập sinh|O
Broom|bruːm|Cái chổi|P
Test Report|test rɪˈpɔːrt|Báo cáo thử nghiệm|Q
Diaphragm|ˈdaɪəfræm|Màng ngăn|M
Compressor|kəmˈpresər|Máy nén khí|M
Casting|ˈkæstɪŋ|Đúc|P
Ramp-up|ræmp ʌp|Tăng sản lượng|P
Bucket|ˈbʌkɪt|Cái xô|P
Confined Space|kənˈfaɪnd speɪs|Không gian hạn chế|S
Aisle|aɪl|Lối đi|P
Chairperson|ˈtʃerpɜːrsən|Người chủ trì họp|O
Permission|pərˈmɪʃən|Sự cho phép|O
Busy|ˈbɪzi|Bận rộn|O
Expense|ɪkˈspens|Chi phí|F
Step|step|Bước|Q
Deliver|dɪˈlɪvər|Giao|L
Severity|sɪˈverɪti|Mức độ nghiêm trọng|Q
Simulation|ˌsɪmjəˈleɪʃən|Mô phỏng|M
Guest|ɡest|Khách mời|O
Forecast|ˈfɔːrkæst|Dự báo nhu cầu|L
Audit Program|ˈɔːdɪt ˈproʊɡræm|Chương trình đánh giá|Q
Change|tʃeɪndʒ|Thay đổi|Q
Medical Leave|ˈmedɪkəl liːv|Nghỉ ốm|O
Product Recall|ˈprɑːdəkt ˈriːkɔːl|Thu hồi sản phẩm|Q
Plastic|ˈplæstɪk|Nhựa|M
Bit|bɪt|Mũi khoan|M
Spray|spreɪ|Bình xịt|P
Ship|ʃɪp|Tàu thủy|L
Edge|edʒ|Cạnh|M
Button|ˈbʌtən|Nút bấm|M
Grinder|ˈɡraɪndər|Máy mài|M
Melt|melt|Nung chảy|P
Correct|kəˈrekt|Đúng|Q
Finish|ˈfɪnɪʃ|Hoàn thành|O
Design|dɪˈzaɪn|Thiết kế|P
Micrometer|maɪˈkrɑːmətər|Panme|M
Process|ˈprɑːses|Quy trình|Q
Standard|ˈstændərd|Tiêu chuẩn|M
Late|leɪt|Muộn|O
Checklist|ˈtʃeklɪst|Danh sách kiểm tra|Q
Camera|ˈkæmərə|Máy ảnh|M
Escalation Path|ˌeskəˈleɪʃən pæθ|Quy trình báo cấp trên|O
Kaizen|ˈkaɪzen|Cải tiến liên tục|P
Piston|ˈpɪstən|Pít-tông|M
Brainstorming|ˈbreɪnstɔːrmɪŋ|Động não|Q
Gloves|ɡlʌvz|Găng tay bảo hộ|S
Mechanic|mɪˈkænɪk|Thợ máy|P
Follow|ˈfɑːloʊ|Làm theo|O
Job Description|dʒɑːb dɪˈskrɪpʃən|Mô tả công việc|O
Round|raʊnd|Tròn|M
Quick Win|kwɪk wɪn|Cải tiến nhanh|P
Size|saɪz|Kích cỡ|M
Transformer|trænsˈfɔːrmər|Máy biến áp|M
Lever|ˈlevər|Cần gạt|M
Copper|ˈkɑːpər|Đồng|M
Station|ˈsteɪʃən|Trạm|P
Welder|ˈweldər|Thợ hàn|P
Clutch|klʌtʃ|Bộ ly hợp|M
Invoice|ˈɪnvɔɪs|Hóa đơn|F
Accrual|əˈkruːəl|Dồn tích|F
Variable Data|ˈveriəbəl ˈdeɪtə|Dữ liệu biến số|Q
Accreditation|əˌkredɪˈteɪʃən|Công nhận|Q
Spot Buy|spɑːt baɪ|Mua giao ngay|L
Copy|ˈkɑːpi|Bản sao|O
Quality Plan|ˈkwɑːləti plæn|Kế hoạch chất lượng|Q
Actuator|ˈæktʃueɪtər|Cơ cấu chấp hành|M
Rework|ˌriːˈwɜːrk|Gia công lại|Q
Mold|moʊld|Khuôn đúc|M
Chisel|ˈtʃɪzəl|Cái đục|M
Start|stɑːrt|Bắt đầu|P
Print|prɪnt|In|O
Retention Period|riˈtenʃən ˈpɪriəd|Thời gian lưu trữ|Q
Rule|ruːl|Quy tắc|Q
Target Setting|ˈtɑːrɡɪt ˈsetɪŋ|Đặt mục tiêu|Q
Ladder|ˈlædər|Cái thang|M
Shipment|ˈʃɪpmənt|Chuyến hàng|L
Stock Count|stɑːk kaʊnt|Kiểm kê hàng tồn kho|L
Productivity|ˌproʊdəkˈtɪvɪti|Năng suất|O
Maintenance|ˈmeɪntənəns|Bảo trì|P
Chart|tʃɑːrt|Biểu đồ|Q
Signature|ˈsɪɡnətʃər|Chữ ký|O
Boiler|ˈbɔɪlər|Nồi hơi|M
Customer|ˈkʌstəmər|Khách hàng|L
Attribute|ˈætrɪbjuːt|Đặc tính định tính|Q
Storage|ˈstɔːrɪdʒ|Lưu trữ|L
Power Tool|ˈpaʊər tuːl|Dụng cụ điện|M
Saw|sɔː|Cưa|M
Negotiate|nɪˈɡoʊʃieɪt|Đàm phán|O
Ergonomics|ˌɜːrɡəˈnɑːmɪks|Công thái học|S
Assembly|əˈsembli|Lắp ráp|P
Error|ˈerər|Lỗi sai|Q
Heads-up|hedz ʌp|Thông báo trước|O
Signal|ˈsɪɡnəl|Tín hiệu|M
Gap|ɡæp|Khoảng hở|Q
Audit Trail|ˈɔːdɪt treɪl|Dấu vết đánh giá|Q
Chain|tʃeɪn|Dây xích|M
Rough|rʌf|Thô ráp|M
Tolerance|ˈtɑːlərəns|Dung sai|Q
Yield Rate|jiːld reɪt|Tỷ lệ đạt|Q
Master List|ˈmæstər lɪst|Danh mục chính|Q
Number|ˈnʌmbər|Con số|Q
Pipe|paɪp|Ống dẫn|M
Noise Exposure|nɔɪz ɪkˈspoʊʒər|Tiếp xúc tiếng ồn|S
Inspect|ɪnˈspekt|Kiểm tra kỹ|Q
Exit|ˈeksɪt|Lối ra|P
Receipt|rɪˈsiːt|Biên lai|F
Audit|ˈɔːdɪt|Đánh giá|Q
Stamp|stæmp|Con dấu|O
Compare|kəmˈper|So sánh|O
Quote|kwoʊt|Báo giá|L
Goal|ɡoʊl|Mục đích|O
Problem|ˈprɑːbləm|Vấn đề|Q
Data Collection|ˈdeɪtə kəˈlekʃən|Thu thập dữ liệu|Q
Data Integrity|ˈdeɪtə ɪnˈteɡrəti|Tính toàn vẹn dữ liệu|O
Milestone|ˈmaɪlstoʊn|Cột mốc|O
Angle|ˈæŋɡəl|Góc nghiêng|M
Skill|skɪl|Kỹ năng|O
Expenditure|ɪkˈspendɪtʃər|Chi tiêu|F
Connector|kəˈnektər|Đầu nối|M
Timesheet|ˈtaɪmʃiːt|Bảng chấm công|O
Break-Even|breɪk ˈiːvɪn|Điểm hòa vốn|F
Clean|kliːn|Làm sạch|Q
Barcode|ˈbɑːrkoʊd|Mã vạch|L
Mistake Proofing|mɪˈsteɪk ˈpruːfɪŋ|Phòng chống sai lỗi|P
Workstation|ˈwɜːrksteɪʃən|Trạm làm việc|P
Brass|bræs|Đồng thau|M
Energy Saving|ˈenərdʒi ˈseɪvɪŋ|Tiết kiệm năng lượng|S
Quotation|kwoʊˈteɪʃən|Báo giá|L
Awareness|əˈwernəs|Nhận thức|Q
Smoke|smoʊk|Khói|M
Energy|ˈenərdʒi|Năng lượng|M
Hole|hoʊl|Lỗ|M
Alarm|əˈlɑːrm|Chuông báo|P
Internal Audit|ɪnˈtɜːrnəl ˈɔːdɪt|Đánh giá nội bộ|Q
Contract|ˈkɑːntrækt|Hợp đồng|L
Sketch|sketʃ|Bản phác thảo|M
Gradient|ˈɡreɪdiənt|Độ dốc|M
Seamless|ˈsiːmləs|Liền mạch|O
Rebate|ˈriːbeɪt|Hoàn tiền|F
Fastener|ˈfæsnər|Vật liệu kẹp chặt|M
Respirator|ˈrespəreɪtər|Mặt nạ phòng độc|S
Bronze|brɑːnz|Đồng thiếc|M
Scale|skeɪl|Cái cân|M
Lubricant|ˈluːbrəkənt|Chất bôi trơn|M
Exam|ɪɡˈzæm|Kỳ thi|O
Conveyor|kənˈveɪər|Băng tải|P
Coordination|koʊˌɔːrdəˈneɪʃən|Phối hợp|O
Overtime Pay|ˈoʊvərtaɪm peɪ|Tiền tăng ca|O
Initiative|ɪˈnɪʃətɪv|Sáng kiến|O
Bonus|ˈboʊnəs|Tiền thưởng|F
Issue Log|ˈɪʃuː lɔːɡ|Sổ ghi nhận vấn đề|Q
Valve|vælv|Van|M
Grievance|ˈɡriːvəns|Khiếu nại|O
Exposure|ɪkˈspoʊʒər|Phơi nhiễm|S
Bolt|boʊlt|Bu lông|M
Bearing|ˈberɪŋ|Vòng bi|M
Tape|teɪp|Băng dính|M
Paraphrase|ˈpærəfreɪz|Diễn đạt lại|O
Fuel|ˈfjuːəl|Nhiên liệu|M
Staff Meeting|stæf ˈmiːtɪŋ|Họp toàn thể nhân viên|O
Shift Handover|ʃɪft ˈhændoʊvər|Bàn giao ca|P
Driver|ˈdraɪvər|Tài xế|P
Temporary Fix|ˈtempəreri fɪks|Biện pháp tạm thời|Q
Work Environment|wɜːrk ɪnˈvaɪrənmənt|Môi trường làm việc|Q
Quality|ˈkwɑːləti|Chất lượng|Q
Glue|ɡluː|Keo dán|M
Ratio|ˈreɪʃioʊ|Tỷ số|Q
Overhead|ˈoʊvərhed|Chi phí chung|F
File|faɪl|Giũa|M
Fan|fæn|Quạt|M
Knob|nɑːb|Núm vặn|M
Cheap|tʃiːp|Rẻ|F
Kindly|ˈkaɪndli|Vui lòng|O
Control Limit|kənˈtroʊl ˈlɪmət|Giới hạn kiểm soát|Q
Jig|dʒɪɡ|Đồ gá|P
Bench|bentʃ|Bàn thợ|M
Pulley|ˈpʊli|Puli|M
Wood|wʊd|Gỗ|M
Line Balancing|laɪn ˈbælənsɪŋ|Cân bằng chuyền|P
Fault|fɔːlt|Sự cố máy|Q
Update|ˈʌpdeɪt|Cập nhật|O
Device|dɪˈvaɪs|Thiết bị nhỏ|M
Throughput|ˈθruːpʊt|Sản lượng|P
Cooler|ˈkuːlər|Bộ làm mát|M
Aluminum|əˈluːmənəm|Nhôm|M
Snap Ring|snæp rɪŋ|Vòng hãm|M
Help|help|Giúp đỡ|O
Cable|ˈkeɪbəl|Dây cáp|M
Magnet|ˈmæɡnət|Nam châm|M
Boots|buːts|Ủng|S
Cart|kɑːrt|Xe đẩy|M
Job Rotation|dʒɑːb roʊˈteɪʃən|Luân chuyển công việc|O
Alloy|ˈælɔɪ|Hợp kim|M
Sequencing|ˈsiːkwənsɪŋ|Lên trình tự sản xuất|P
Stud|stʌd|Bu lông cấy|M
Confirm|kənˈfɜːrm|Xác nhận|O
Project|ˈprɑːdʒekt|Dự án|O
Heavy|ˈhevi|Nặng|M
Control Plan|kənˈtroʊl plæn|Kế hoạch kiểm soát|Q
Reimbursement|ˌriːɪmˈbɜːrsmənt|Hoàn ứng|O
Conductivity|ˌkɑːndʌkˈtɪvəti|Độ dẫn điện|M
Torque|tɔːrk|Mô-men xoắn|M
Latch|lætʃ|Chốt cài|M
Extinguisher|ɪkˈstɪŋɡwɪʃər|Bình chữa cháy|S
Carbon Footprint|ˈkɑːrbən ˈfʊtprɪnt|Dấu chân carbon|S
Cost Reduction|kɔːst rəˈdʌkʃən|Giảm chi phí|L
Replace|rɪˈpleɪs|Thay thế|P
Schedule|ˈskedʒuːl|Lịch trình|O
Income|ˈɪnkʌm|Thu nhập|F
Vest|vest|Áo phản quang|S
Pressing|ˈpresɪŋ|Dập|P
Dry|draɪ|Làm khô|P
Procurement|proʊˈkjʊrmənt|Mua sắm|L
Critical Defect|ˈkrɪtɪkəl ˈdiːfekt|Lỗi nghiêm trọng|Q
Holiday|ˈhɑːlədeɪ|Ngày nghỉ lễ|O
Tool Life|tuːl laɪf|Tuổi thọ dụng cụ cắt|P
Design Review|dɪˈzaɪn rɪˈvjuː|Xem xét thiết kế|M
Changeover|ˈtʃeɪndʒoʊvər|Chuyển đổi sản xuất|P
Standard Work|ˈstændərd wɜːrk|Công việc chuẩn|Q
Automation|ˌɔːtəˈmeɪʃən|Tự động hóa|P
Datum|ˈdeɪtəm|Mặt chuẩn|M
Socket|ˈsɑːkət|Ổ cắm|M
Answer|ˈænsər|Câu trả lời|O
Box|bɑːks|Hộp|L
Document Control|ˈdɑːkjəment kənˈtroʊl|Kiểm soát tài liệu|Q
Coupling|ˈkʌplɪŋ|Khớp nối|M
Waste Management|weɪst ˈmænɪdʒmənt|Quản lý chất thải|S
Asset|ˈæset|Tài sản|F
Polish|ˈpɑːlɪʃ|Đánh bóng|P
Defect Rate|ˈdiːfekt reɪt|Tỷ lệ lỗi|Q
Exit Interview|ˈeksɪt ˈɪntərvjuː|Phỏng vấn nghỉ việc|O
Sensor|ˈsensər|Cảm biến|M
Hose|hoʊz|Ống mềm|M
Approval|əˈpruːvəl|Phê duyệt|O
Three-way Match|θriː weɪ mætʃ|Đối chiếu ba bên|L
Wrong|rɔːŋ|Sai|Q
True Position|truː pəˈzɪʃən|Vị trí thực|M
Total|ˈtoʊtəl|Tổng cộng|Q
Resonance|ˈrezənəns|Cộng hưởng|M
Current State|ˈkɜːrənt steɪt|Trạng thái hiện tại|P
Frame|freɪm|Khung|M
Slot|slɑːt|Rãnh|M
Interview|ˈɪntərvjuː|Phỏng vấn|O
Nozzle|ˈnɑːzəl|Vòi phun|M
Axle|ˈæksəl|Trục bánh xe|M
Search|sɜːrtʃ|Tìm kiếm|O
Align|əˈlaɪn|Căn thẳng|P
Continuous Flow|kənˈtɪnjuːəs floʊ|Dòng chảy liên tục|P
Zone|zoʊn|Khu vực|P
Current|ˈkɜːrənt|Dòng điện|M
Corner|ˈkɔːrnər|Góc|M
Policy|ˈpɑːləsi|Chính sách|Q
Lift|lɪft|Nâng lên|M
Zinc|zɪŋk|Kẽm|M
Forklift|ˈfɔːrklɪft|Xe nâng|L
Apology|əˈpɑːlədʒi|Lời xin lỗi|Q
Plate|pleɪt|Tấm kim loại|M
Interest|ˈɪntrəst|Tiền lãi|F
Quality Gate|ˈkwɑːləti ɡeɪt|Cửa kiểm soát chất lượng|P
Switch|swɪtʃ|Công tắc|M
Light|laɪt|Nhẹ|M
Slip Fit|slɪp fɪt|Lắp lỏng|M
Quality Policy|ˈkwɑːləti ˈpɑːləsi|Chính sách chất lượng|Q
Interference|ˌɪntərˈfɪrəns|Độ dôi|M
Nut|nʌt|Đai ốc|M
Headcount|ˈhedkaʊnt|Số lượng nhân sự|O
Order|ˈɔːrdər|Đơn hàng|L
Deviation|ˌdiːviˈeɪʃən|Sai lệch|Q
Sampling Plan|ˈsæmplɪŋ plæn|Kế hoạch lấy mẫu|Q
Yellow Belt|ˈjeloʊ belt|Đai vàng Six Sigma|Q
Width|wɪdθ|Chiều rộng|M
Green Belt|ɡriːn belt|Đai xanh Six Sigma|Q
Decision|dɪˈsɪʒən|Quyết định|O
Cost Breakdown|kɔːst ˈbreɪkdaʊn|Phân tích chi phí|L
Competence|ˈkɑːmpətɪns|Năng lực|Q
Desk|desk|Bàn làm việc|O
Gauge|ɡeɪdʒ|Dụng cụ đo|Q
Functional Test|ˈfʌŋkʃənəl test|Kiểm tra chức năng|Q
Strength|streŋθ|Độ bền|M
Attendee|əˌtenˈdiː|Người tham dự|O
Express Delivery|ɪkˈspres dɪˈlɪvəri|Giao hàng nhanh|L
Dust|dʌst|Bụi|M
Evacuation|ɪˌvækjuˈeɪʃən|Sơ tán|S
Filter|ˈfɪltər|Bộ lọc|M
Credit|ˈkredɪt|Tín dụng|F
On-site Audit|ɑːn saɪt ˈɔːdɪt|Đánh giá tại chỗ|Q
Emergency Exit|ɪˈmɜːrdʒənsi ˈeksɪt|Lối thoát hiểm|S
Tube|tuːb|Ống nhỏ|M
Parallelism|ˈpærəlelɪzəm|Độ song song|M
Reject|rɪˈdʒekt|Từ chối|O
Histogram|ˈhɪstəɡræm|Biểu đồ tần suất|Q
Record|ˈrekərd|Hồ sơ|Q
Hard|hɑːrd|Cứng|M
Pump|pʌmp|Máy bơm|M
Spacer|ˈspeɪsər|Vòng đệm khoảng cách|M
Hardware|ˈhɑːrdwer|Phần cứng|O
Site|saɪt|Công trường|P
Process Owner|ˈprɑːses ˈoʊnər|Chủ sở hữu quá trình|Q
Return|rɪˈtɜːrn|Trả lại|L
Boss|bɔːs|Sếp|O
Appraisal|əˈpreɪzəl|Đánh giá nhân viên|O
Bar|bɑːr|Thanh|M
Attached|əˈtætʃt|Đính kèm|O
Audit Scope|ˈɔːdɪt skoʊp|Phạm vi đánh giá|Q
Investment|ɪnˈvestmənt|Khoản đầu tư|F
Black Belt|blæk belt|Đai đen|Q
Reliability|riˌlaɪəˈbɪləti|Độ tin cậy|O
Integration|ˌɪntɪˈɡreɪʃən|Tích hợp hệ thống|O
Work Order|wɜːrk ˈɔːrdər|Lệnh sản xuất|P
Compliance|kəmˈplaɪəns|Tuân thủ|O
Fill|fɪl|Đổ đầy|P
Manual Handling|ˈmænjuːəl ˈhændlɪŋ|Nâng chuyển bằng tay|S
Equipment|ɪˈkwɪpmənt|Trang thiết bị|M
Flatness|ˈflætnəs|Độ phẳng|M
Shift Allowance|ʃɪft əˈlaʊəns|Phụ cấp ca|O
Career|kəˈrɪr|Sự nghiệp|O
Load|loʊd|Tải trọng|M
Cargo|ˈkɑːrɡoʊ|Hàng hóa|L
Dent|dent|Vết móp|Q
Resignation|ˌrezɪɡˈneɪʃən|Từ chức|O
Oil|ɔɪl|Dầu|M
Floor|flɔːr|Sàn nhà|P
Expense Report|ɪkˈspens rɪˈpɔːrt|Báo cáo chi phí|O
Shift Schedule|ʃɪft ˈskedʒuːl|Lịch phân ca|O
Weight|weɪt|Trọng lượng|M
Paper|ˈpeɪpər|Giấy|M
Subsidy|ˈsʌbsɪdi|Trợ cấp|F
Inventory Waste|ˈɪnvəntɔːri weɪst|Lãng phí tồn kho|P
Rejection Rate|rɪˈdʒekʃən reɪt|Tỷ lệ loại|P
Key|kiː|Chìa khóa|S
Prototype|ˈproʊtətaɪp|Mẫu thử|M
Tendering|ˈtendərɪŋ|Đấu thầu|L
Question|ˈkwestʃən|Câu hỏi|O
Customs|ˈkʌstəmz|Hải quan|L
Offer|ˈɔːfər|Lời đề nghị|O
Fee|fiː|Lệ phí|F
Contingency|kənˈtɪndʒənsi|Dự phòng|O
Glass|ɡlæs|Kính|M
Labor Cost|ˈleɪbər kɔːst|Chi phí nhân công|F
Choose|tʃuːz|Chọn|O
Certificate|sərˈtɪfɪkət|Chứng chỉ|O
Folder|ˈfoʊldər|Thư mục|O
Truck|trʌk|Xe tải|L
Wheel|wiːl|Bánh xe|M
Inspector|ɪnˈspektər|Kiểm tra viên|P
Procedure|prəˈsiːdʒər|Thủ tục|Q
Speed|spiːd|Tốc độ|M
Delivery Note|dɪˈlɪvəri noʊt|Phiếu giao hàng|L
Leadership|ˈliːdərʃɪp|Sự lãnh đạo|Q
Manifest|ˈmænəfest|Bản kê khai hàng hóa|L
Freight Cost|freɪt kɔːst|Chi phí vận chuyển|L
Objective|əbˈdʒektɪv|Mục tiêu|O
Engineer|ˌendʒɪˈnɪr|Kỹ sư|P
Nominal Value|ˈnɑːmənəl ˈvæljuː|Giá trị danh nghĩa|M
Day Off|deɪ ɔːf|Ngày nghỉ|O
Punch|pʌntʃ|Chày dập|M
Thick|θɪk|Dày|M
Bag|bæɡ|Cái túi|P
Balance|ˈbæləns|Số dư|F
Opening Meeting|ˈoʊpənɪŋ ˈmiːtɪŋ|Cuộc họp khai mạc|Q
Recruitment|rɪˈkruːtmənt|Tuyển dụng|O
Gate|ɡeɪt|Cổng|P
Strategy|ˈstrætədʒi|Chiến lược|O
Stop|stɑːp|Dừng lại|P
Acknowledge|ækˈnɑːlɪdʒ|Xác nhận đã nhận|O
Brush|brʌʃ|Bàn chải|M
Postpone|poʊstˈpoʊn|Hoãn lại|O
Port|pɔːrt|Cảng|L
Conformity|kənˈfɔːrməti|Sự phù hợp|Q
Password|ˈpæswɜːrd|Mật khẩu|O
Branch|bræntʃ|Chi nhánh|L
Coating|ˈkoʊtɪŋ|Lớp phủ|M
Risk Control|rɪsk kənˈtroʊl|Kiểm soát rủi ro|S
Subject|ˈsʌbdʒɪkt|Tiêu đề thư|O
Cloud|klaʊd|Điện toán đám mây|O
Risk|rɪsk|Rủi ro|O
Debrief|dɪˈbriːf|Họp rút kinh nghiệm|O
Expectation|ˌekspekˈteɪʃən|Kỳ vọng|O
Safe|seɪf|An toàn|Q
Cam|kæm|Trục cam|M
Discipline|ˈdɪsəplɪn|Kỷ luật|O
Partner|ˈpɑːrtnər|Đối tác|L
Profit|ˈprɑːfɪt|Lợi nhuận|F
Handle|ˈhændəl|Tay cầm|M
Friction|ˈfrɪkʃən|Ma sát|M
Tool|tuːl|Dụng cụ|M
Workforce|ˈwɜːrkfɔːrs|Lực lượng lao động|O
Manual|ˈmænjuːəl|Sổ tay hướng dẫn|Q
Business Trip|ˈbɪznɪs trɪp|Công tác|O
Printer|ˈprɪntər|Máy in|M
Training Record|ˈtreɪnɪŋ ˈrekərd|Hồ sơ đào tạo|O
Part|pɑːrt|Chi tiết|M
Tank|tæŋk|Bồn chứa|M
Flange|flændʒ|Mặt bích|M
Hold|hoʊld|Tạm giữ|Q
Turnaround Time|ˈtɜːrnəraʊnd taɪm|Thời gian xử lý|O
Range|reɪndʒ|Phạm vi đo|Q
Straight|streɪt|Thẳng|M
Import|ˈɪmpɔːrt|Nhập khẩu|L
Seal|siːl|Phớt|M
Bandwidth|ˈbændwɪdθ|Năng lực xử lý công việc|O
Stress|stres|Ứng suất|M
Lesson|ˈlesən|Bài học|O
Lens|lenz|Thấu kính|M
Reminder|rɪˈmaɪndər|Nhắc nhở|O
Tray|treɪ|Khay|L
Verification|ˌverɪfɪˈkeɪʃən|Kiểm chứng|Q
Lamp|læmp|Đèn|M
Retaining Ring|rɪˈteɪnɪŋ rɪŋ|Vòng hãm|M
Analytics|ˌænəˈlɪtɪks|Phân tích dữ liệu|O
Customs Duty|ˈkʌstəmz ˈduːti|Thuế hải quan|L
Audit Conclusion|ˈɔːdɪt kənˈkluːʒən|Kết luận đánh giá|Q
Measure|ˈmeʒər|Đo|P
Brake|breɪk|Phanh|M
Action Item|ˈækʃən ˈaɪtəm|Hạng mục hành động|O
Vendor Code|ˈvendər koʊd|Mã nhà cung cấp|L
Risk Matrix|rɪsk ˈmeɪtrɪks|Ma trận rủi ro|S
Adapter|əˈdæptər|Bộ chuyển đổi|M
Stock|stɑːk|Hàng tồn|L
Route|ruːt|Tuyến đường|L
Probation Period|proʊˈbeɪʃən ˈpɪriəd|Thời gian thử việc|O
Queue|kjuː|Hàng chờ|P
Result|rɪˈzʌlt|Kết quả|Q
Table|ˈteɪbəl|Bảng|Q
Safety Harness|ˈseɪfti ˈhɑːrnɪs|Dây đai an toàn|S
Chair|tʃer|Cái ghế|O
Blanket Order|ˈblæŋkɪt ˈɔːrdər|Đơn hàng khung|L
Tag|tæɡ|Thẻ|L
Accident|ˈæksɪdənt|Tai nạn|S
Overtime|ˈoʊvərtaɪm|Làm thêm giờ|O
Control Phase|kənˈtroʊl feɪz|Giai đoạn kiểm soát|Q
Engine|ˈendʒɪn|Động cơ máy|M
Bottleneck|ˈbɑːtəlnek|Nút thắt cổ chai|P
Permanent Fix|ˈpɜːrmənənt fɪks|Biện pháp lâu dài|Q
Validation|ˌvæləˈdeɪʃən|Xác nhận hiệu lực|M
Dashboard|ˈdæʃbɔːrd|Bảng điều khiển|O
Batch|bætʃ|Lô hàng|P
Final Inspection|ˈfaɪnəl ɪnˈspekʃən|Kiểm tra thành phẩm|Q
Payment Terms|ˈpeɪmənt tɜːrmz|Điều khoản thanh toán|L
Attribute Gauge|ˈætrɪbjuːt ɡeɪdʒ|Dụng cụ đo thuộc tính|Q
Mill|mɪl|Máy phay|M
Request|rɪˈkwest|Yêu cầu|O
Annual Leave|ˈænjuːəl liːv|Nghỉ phép năm|O
Delivery|dɪˈlɪvəri|Giao hàng|L
Robot|ˈroʊbɑːt|Rô-bốt|P
Packing|ˈpækɪŋ|Đóng gói|P
Plug|plʌɡ|Phích cắm|M
Job|dʒɑːb|Công việc|O
Plating|ˈpleɪtɪŋ|Mạ|M
Field Return|fiːld rɪˈtɜːrn|Hàng lỗi trả về|Q
Leak|liːk|Rò rỉ|Q
Liner|ˈlaɪnər|Bạc lót|M
Cross-docking|krɔːs ˈdɑːkɪŋ|Chuyển tải trực tiếp|L
Expensive|ɪkˈspensɪv|Đắt|F
Incoming Quality|ˈɪnkʌmɪŋ ˈkwɑːləti|Chất lượng hàng đầu vào|Q
`.trim().split("\n").map(line => line.split("|"));
const PACES = [1 / 6, 0.5, 1, 5, 15, 30, 60];   // phút: 10 giây, 30 giây, 1 phút...
const BURST = 30, BURST_TALL = 20;      // iOS chỉ nhận số hình có hạn, nên nhịp dưới 5 phút chạy một đợt từng này từ sau mỗi lần chạm
const SLOW = 30;                        // hết đợt nhanh thì đổi mỗi 30 phút
const AHEAD = 120;                      // phút xếp sẵn cho 2 lần refreshMinutes
const FULL_FOOD = 5, BITE = 30 * 60000, GAIN = 0.25; // 5 phần ăn, mỗi phần no 30 phút; mỗi từ đúng được 1/4 phần
const KG = { min: 2, max: 20, word: 0.05, hungryHour: 0.1 };   // mỗi từ đúng +0,05 kg; đói hẳn thì mỗi giờ giảm gấp đôi
const BUILDS = [{ under: 4, name: "Gầy", wide: -1 }, { under: 8, name: "Vừa", wide: 0 }, { under: 14, name: "Mập", wide: 1 }, { under: Infinity, name: "Béo ú", wide: 2 }];
const LEARNING = 6, HITS = 2;           // học 6 từ một lúc, đúng 2 lần thì thuộc
const ASKING = 10 * 60000, SAYING = 60000;
const SPRITES = {   // 23 hàng x 20 cột. E F B: mắt, T: chỗ rơi nước mắt
  cat: ".......KKKKKK......./.....KKYYYHYYKK...../....KYYYYYHYYYYK..../...KYYYYYYHYYYYYK.../...KYYYYYYHYYYYYK.../..KOOOOOOOOOOOOOOK../.KOOOOOOOOOOOOOOOOK./..KKKKKKKKKKKKKKKK../..KGGGGGGGGGGGGGGK../..KGGGGGGGGGGGGGGK../..KGGEEGGGGGGEEGGK../..KGGFBGGGGGGFBGGK../..KGPTGGWNNWGGGPGK../..KGGGGWWKKWWGGGGK../...KGGGWWWWWWGGGK.../....KKGGGGGGGGKK..../...KSGGGWWWWGGGSK.KK/..KSGGGWWWWWWGGGSKGK/..KGGGGWWWWWWGGGGKGK/..KGGGGWWWWWWGGGGGK./...KGGGGWWWWGGGGKK../....KKWWKKKKWWKK..../......KK....KK......",
  owl: "..................../...KK..........KK.../...KGK........KGK.../...KGGKKKKKKKKGGK.../...KGGGGGGGGGGGGK.../..KGGGGGGGGGGGGGGK../..KGWWWWGGGGWWWWGK../..KWWWWWWGGWWWWWWK../..KWWEEWWGGWWEEWWK../..KWWFBWWNNWWFBWWK../..KWWTWWWNNWWWWWWK../..KGWWWWGNNGWWWWGK../..KGGGGGGGGGGGGGGK../.KSGGGYYYYYYYYGGGSK./.KSGGYYSYYYYSYYGGSK./KSSGGYYYYSSYYYYGGSSK/KSSGGYYSYYYYSYYGGSSK/KSSGGYYYYSSYYYYGGSSK/.KSGGYYSYYYYSYYGGSK./.KSGGGYYYYYYYYGGGSK./..KKGGGGGGGGGGGGKK../....KKKKKKKKKKKK..../.....NNN....NNN.....",
  dog: "..................../.....KKKKKKKKKK...../...KKGGGGGGGGGGKK.../..KSKGGGGGGGGGGKSK../.KSSKGGGGGGGGGGKSSK./.KSSSGGGGWWGGGGSSSK./.KSSSGGGGWWGGGGSSSK./.KSSSGGGGWWGGGGSSSK./.KSSSGGGGWWGGGGSSSK./.KSSSGGGGWWGGGGSSSK./.KSSKGEEGWWGEEGKSSK./.KSSKGFBGWWGFBGKSSK./.KSSKGTWWNNWWGGKSSK./..KKKGWWWKKWWWGKKK../....KGGWWWWWWGGK..../.....KKGGGGGGKK...../...KSGGGWWWWGGGSK.KK/..KSGGGWWWWWWGGGSKGK/..KGGGGWWWWWWGGGGKGK/..KGGGGWWWWWWGGGGGK./...KGGGGWWWWGGGGKK../....KKWWKKKKWWKK..../......KK....KK......",
  rabbit: "....KKK......KKK..../...KGPGK....KGPGK.../...KGPGK....KGPGK.../...KGPGK....KGPGK.../...KGPGK....KGPGK.../...KGPGGKKKKGGPGK.../...KGGGGGGGGGGGGK.../..KGGGGGGGGGGGGGGK../..KGGGGGGGGGGGGGGK../..KGGGGGGGGGGGGGGK../..KGGEEGGGGGGEEGGK../..KGGFBGGGGGGFBGGK../..KGPTGGGNNGGGGPGK../..KGGGGGSKKSGGGGGK../...KGGGGGGGGGGGGK.../....KKGGGGGGGGKK..../...KSGGGYYYYGGGSK.../..KSGGGYYYYYYGGGSK../..KGGGGYYYYYYGGGGKK./..KGGGGYYYYYYGGGGKGK/...KGGGGYYYYGGGGKKK./....KKGGKKKKGGKK..../......KK....KK......",
};
const PETS = [
  { name: "Mèo", art: "cat", body: 16, lid: "G", colors: { G: "#8FA3BF", S: "#7388A6", W: "#F7F4EC", P: "#F2A0A8", N: "#E8798A", Y: "#FFC93C", H: "#FFE79A", O: "#F29F05" } },
  { name: "Cú", art: "owl", body: 12, lid: "W", colors: { G: "#E8772E", S: "#B9531A", W: "#FFF6E6", Y: "#FFD9A0", N: "#F2B705" } },
  { name: "Cún", art: "dog", body: 16, lid: "G", colors: { G: "#D9A066", S: "#8A5A34", W: "#FFF3E0", N: "#3A2A2A" } },
  { name: "Thỏ", art: "rabbit", body: 16, lid: "G", colors: { G: "#F4EFF2", S: "#D9CDD6", Y: "#FFFFFF", P: "#F5A9B8", N: "#E8798A" } },
];
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o }), pill = (label, color, { icon, font = 15, ...o }) => HStack({ spacing: 6, clip: "capsule", ...o }, icon ? Icon(icon, { font: 17, weight: "semibold", color }) : null, t(label, font, "semibold", { color, padding: { trailing: icon ? 4 : 0 } }));
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    main: (label, action, args, o) => Button({ action, args, hidden: o?.hidden }, pill(label, ground, { height: 40, padding: { horizontal: 16 }, background: ink, ...o, hidden: undefined })),
    quiet: (label, action, args, o) => Button({ action, args, hidden: o?.hidden }, pill(label, ink, { height: 32, padding: { horizontal: 12 }, border: { color: { color: ink, opacity: 0.2 }, width: 1 }, ...o, hidden: undefined })),
    round: (icon, label, action, args, o) => Button({ action, args, hidden: o?.hidden }, Icon(icon, { label, font: 17, color: gray, width: 32, height: 32, ...o, hidden: undefined })),
    tile: (name, o = {}) => Icon(name, { font: 20, color: accent, width: 36, height: 36, background: well, cornerRadius: 12, ...o }),
    hero: (label, value, font = 34, o = {}) => VStack({ align: "leading", spacing: 2 }, t(label, 15, "regular", { color: gray }), t(value, font, "bold", { contentTransition: "numericText", accentable: true, ...o })),
    pair: (title, line, font = 15, o = {}) => VStack({ align: "leading", spacing: font > 13 ? 6 : 4, maxWidth: "infinity", frameAlign: "leading" }, t(title, font, "semibold", o), line ? t(line, font, "regular", { color: gray, ...o }) : null),
    chip: (value, font = 15, o = {}) => t(value, font, "bold", { color: ground, background: accent, cornerRadius: 10, height: 36, padding: { horizontal: 8 }, ...o }),
    box: (o, ...kids) => VStack({ align: "leading", spacing: 6, padding: 12, background: well, cornerRadius: 16, ...o }, kids),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, design: "rounded", lineGap: 3, padding: 4, ...FULL } }; };
const P = (light, dark) => ({ light, dark }), LEFT = { maxWidth: "infinity", frameAlign: "leading" }, WIDE = { maxWidth: "infinity" };
const INK = P("#321800", "#FEEFE3");
const { t, second, main, quiet, box, accent, root } = system({ ground: P("#FFC79B", "#3C1E01"), well: P("#FFB06E", "#512A01"), ink: INK, gray: P("#321800BF", "#FEEFE3B8"), accent: P("#6B3900", "#FFB578") });

// ---- Thú cưng ----
const petOf = ctx => PETS[ctx.state.pet % PETS.length];
const food = ctx => Math.max(0, Math.min(FULL_FOOD, ctx.state.food - (ctx.now - (ctx.state.at || ctx.now)) / BITE));
const parts = ctx => Math.ceil(food(ctx) - 0.001);
const MOODS = ["Đói quá!", "Đang đói", "Hơi đói", "Vui vẻ", "Vui vẻ", "No bụng"];
const fresh = ctx => !!ctx.state.say && ctx.now - ctx.state.sayAt < SAYING;
const moodOf = ctx => (fresh(ctx) ? ctx.state.say : MOODS[parts(ctx)]);
function hungryHours(from, to) {   // chỉ tính 7 giờ đến 22 giờ: ban đêm thú cưng ngủ, không sụt cân
  let ms = 0;
  const d = new Date(from), day = n => h => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, h).getTime();
  for (let n = 0; n < 15 && day(n)(7) < to; n++) ms += Math.max(0, Math.min(to, day(n)(22)) - Math.max(from, day(n)(7)));
  return ms / 3600000;
}
const weight = ctx => { const s = ctx.state, fed = s.at || ctx.now; return Math.max(KG.min, s.kg - KG.hungryHour * hungryHours(fed + s.food * BITE, ctx.now)); };
const kilos = ctx => weight(ctx).toFixed(1).replace(".", ",") + " kg";
const buildOf = ctx => BUILDS.find(b => weight(ctx) < b.under);
const GRID = 24;   // 20 cột và chỗ cho bụng to thêm 2 cột mỗi bên
function shapeOf(pet, wide) {   // nới hoặc bóp phần thân ở giữa, giữ nguyên đầu
  const rows = SPRITES[pet.art].split("/").map((row, y) => {
    if (y >= pet.body) row = wide < 0 ? row.slice(0, 9) + row.slice(11) : row.slice(0, 9) + row[9].repeat(1 + wide) + row[10].repeat(1 + wide) + row.slice(11);
    const side = ".".repeat((GRID - row.length) / 2);
    return side + row + side;
  });
  const neck = pet.body - 1, first = rows[pet.body], from = first.indexOf("K"), to = first.lastIndexOf("KG") < from ? first.lastIndexOf("K") : first.lastIndexOf("SK") + 1;
  if (wide > 0) rows[neck] = [...rows[neck]].map((c, x) => (c === "." && x > from && x < to ? "K" : c)).join("");   // viền vai
  return rows.join("");
}
function drawPet(ctx, cell) {
  const pet = petOf(ctx), n = parts(ctx), joy = fresh(ctx) && ctx.state.right, G = pet.colors[pet.lid], dark = "#1E1A26";
  const eyes = joy ? { E: dark, F: G, B: G } : n <= 1 ? { E: G, F: dark, B: dark } : { E: dark, F: dark, B: "#FFFFFF" };
  const colors = { ...pet.colors, K: "#2B2430", ...eyes, T: n === 0 && !joy ? "#3FA7F5" : G };
  return Dots({ data: shapeOf(pet, buildOf(ctx).wide).split("").map(c => colors[c] ?? null), columns: GRID, gap: 0, shape: "square", width: GRID * cell, height: 23 * cell, label: pet.name + ", " + moodOf(ctx) + ", " + kilos(ctx) });
}
const meal = (ctx, size) => HStack({ spacing: 3 }, Array.from({ length: FULL_FOOD }, (_, i) => {   // chấm đang đầy dần lớn lên từ giữa
  const part = Math.max(0, Math.min(1, food(ctx) - i)), quarter = Math.ceil(part * 4 - 0.004) / 4;
  return ZStack({ width: size, height: size, label: i ? undefined : "No " + parts(ctx) + " trên " + FULL_FOOD }, Circle({ width: size, height: size, fill: { color: INK, opacity: 0.18 } }), quarter ? Circle({ width: size * (0.4 + 0.6 * quarter), height: size * (0.4 + 0.6 * quarter), fill: accent }) : null);
}));

// ---- Từ đang học ----
const slot = (now, every) => Math.floor(now / (every * 60000));
const known = s => s.seen - s.batch.length;
const secs = s => Math.round(s.every * 60), fast = s => secs(s) < 300, burst = ctx => globalThis.NO_BURST_LIMIT ? Infinity : (ctx.family === "extraLarge" ? BURST_TALL : BURST);
const SPEAK = "https://laswy.github.io/Flashcard/say.html#";   // widget iOS không phát được tiếng, nên nút nghe mở trang này. Bản web đọc ngay tại chỗ
const quick = ctx => fast(ctx.state) && ctx.now < ctx.state.quickAt + burst(ctx) * secs(ctx.state) * 1000;
const turn = ctx => { const s = ctx.state; return fast(s) ? slot(ctx.now, SLOW) + Math.max(0, Math.min(burst(ctx), Math.floor((ctx.now - s.quickAt) / (secs(s) * 1000)))) : slot(ctx.now, s.every); };
const shown = ctx => { const s = ctx.state; return fresh(ctx) ? s.show : s.batch.length ? s.batch[turn(ctx) % s.batch.length] : turn(ctx) % WORDS.length; };
const paceName = s => (secs(s) < 60 ? secs(s) + " giây" : s.every + " phút");
const asking = ctx => !!ctx.state.quiz && ctx.now - ctx.state.quiz.at < ASKING;
const any = list => list[Math.floor(Math.random() * list.length)];
function fillBatch(s) { while (s.batch.length < LEARNING && s.seen < WORDS.length) s.batch.push(s.seen++); }
function ask(ctx) {
  const s = ctx.state, now = s.quiz ? s.quiz.word : shown(ctx), old = [];
  for (let i = 0; i < s.seen; i++) if (!s.batch.includes(i) && i !== now) old.push(i);
  const fromBatch = s.batch.filter(i => i !== now);
  const review = old.length > 0 && (!fromBatch.length || Math.random() < 0.25);   // thỉnh thoảng ôn từ đã thuộc
  const word = any(review ? old : fromBatch.length ? fromBatch : s.batch);
  const picks = [word], same = WORDS.map((w, i) => i).filter(i => WORDS[i][3] === WORDS[word][3]);
  while (picks.length < 4) { const i = any(same); if (!picks.some(p => WORDS[p][2] === WORDS[i][2])) picks.push(i); }
  const at = Math.floor(Math.random() * 4); [picks[0], picks[at]] = [picks[at], picks[0]];
  s.quiz = { word, picks, at: ctx.now };
}

// ---- Đồng bộ với bản web ----
// Địa chỉ ô lưu trên máy chủ (sync-server), để trống thì chỉ lưu tại chỗ. Bản web tự đặt SYNC_URL, và SYNC_HEADERS khi có tài khoản. Không ghi địa chỉ thật vào kho mã công khai.
const SYNC = globalThis.SYNC_URL || "";
const SHARED = ["pet", "food", "kg", "at", "batch", "seen", "hits", "last"];   // phần chung, còn câu hỏi và nhịp đổi từ là của riêng từng nơi
const MOST_OPS = 400, WAIT = 4000;
function apply(s, op) {   // một việc đã làm: trả lời một từ, hoặc đổi thú cưng. Trả về true nếu vừa thuộc thêm từ
  if (op.pet !== undefined) { s.pet = op.pet; return false; }
  const at = Math.max(op.at, s.at || 0), then = { state: s, now: at }, word = op.word;
  if (!op.right) {   // từ sai phải học lại từ đầu
    s.hits[word] = 0;
    if (!s.batch.includes(word)) s.batch.push(word);
    return false;
  }
  s.kg = Math.min(KG.max, weight(then) + KG.word);
  s.food = Math.min(FULL_FOOD, food(then) + GAIN); s.at = at;
  if (!s.batch.includes(word)) return false;
  s.hits[word] = (s.hits[word] || 0) + 1;
  if (s.hits[word] < HITS) return false;
  s.batch = s.batch.filter(i => i !== word); delete s.hits[word]; fillBatch(s);
  return true;
}
const newDevice = () => "d" + Math.random().toString(36).slice(2, 10);
function act(s, op) {   // làm ngay tại chỗ, và ghi lại để gửi
  if (SYNC) { s.device ||= newDevice(); op.n = ++s.n; s.ops.push(op); s.ops = s.ops.slice(-MOST_OPS); s.last = { ...s.last, [s.device]: op.n }; }
  return apply(s, op);
}
function adopt(s, got) {   // nhận bản mới hơn từ máy chủ, rồi làm lại những việc mà bản đó chưa có
  if (!got || !(got.v > s.v) || !Array.isArray(got.state?.batch)) return;
  for (const k of SHARED) if (got.state[k] !== undefined) s[k] = got.state[k];
  s.v = got.v;
  s.ops = s.ops.filter(op => op.n > (s.last[s.device] || 0));
  for (const op of s.ops) { apply(s, op); s.last[s.device] = op.n; }
}
const late = ctx => ctx.state.ops.length > 0 && ctx.now - ctx.state.ops[0].at > 10000;   // mạng chậm vài giây thì chưa cần báo
async function sync(ctx, send) {   // mất mạng thì thôi: việc chưa gửi nằm trong ops, lần sau gửi tiếp
  const s = ctx.state, end = Date.now() + WAIT;
  if (!SYNC) return;
  const call = async options => {
    const r = await Promise.race([fetch(SYNC, { ...options, headers: { ...options?.headers, ...globalThis.SYNC_HEADERS } }), sleep(Math.max(0, end - Date.now())).then(() => null)]);
    return r && (r.ok || r.status === 409) ? { ok: r.ok, ...(await r.json()) } : null;
  };
  try {
    if (!send || !s.ops.length) return adopt(s, await call());
    for (let i = 0; i < 3 && s.ops.length; i++) {
      const upTo = s.n, state = Object.fromEntries(SHARED.map(k => [k, s[k]]));
      const got = await call({ method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ base: s.v, state }) });
      if (!got || !got.v) return;
      if (got.ok) { s.v = Math.max(s.v, got.v); s.ops = s.ops.filter(op => op.n > upTo); continue; }
      adopt(s, got);
    }
  } catch (e) { console.log("sync", e); }
}

widget = {
  layout: 2,
  initialState: { every: 15, pet: 0, food: 2, kg: 5, at: 0, batch: [0, 1, 2, 3, 4, 5], seen: 6, hits: {}, quiz: null, show: 0, say: "", sayAt: 0, right: false, quickAt: 0, device: "", v: 0, n: 0, ops: [], last: {} },
  refreshMinutes: 30,
  leftOut: { small: ["pace", "swap"] },
  async load(ctx) {
    const s = ctx.state;
    s.device ||= newDevice();
    await sync(ctx, false);
    if (!s.at) s.at = ctx.now;
  },
  actions: {
    async feed(ctx) { ctx.state.say = ""; ctx.state.quiz = null; await sync(ctx, true); ask(ctx); },
    async stop(ctx) { ctx.state.quiz = null; ctx.state.say = ""; ctx.state.quickAt = ctx.now; await sync(ctx, true); },
    async answer(ctx, args) {
      const s = ctx.state, quiz = s.quiz;
      if (!quiz) return;
      if (quiz.miss !== undefined) return ask(ctx);   // đã xem đáp án đúng
      const word = quiz.word, right = args.pick === word, full = parts(ctx) >= FULL_FOOD;
      s.show = word; s.sayAt = ctx.now; s.right = right;
      const learned = act(s, { word, right, at: ctx.now });
      if (right) {
        s.say = learned ? "Thuộc rồi!" : full ? "No căng!" : "Ngon quá!";
        ask(ctx);   // hỏi liên tiếp cho đến khi bấm dừng
      } else { s.say = "Chưa đúng"; quiz.miss = args.pick; quiz.at = ctx.now; }
      await sync(ctx, true);
    },
    pace(ctx) {   // đợt nhanh đã hết: chạm để chạy lại, đang chạy: sang nhịp kế tiếp
      const s = ctx.state;
      if (!fast(s) || quick(ctx)) s.every = PACES[(PACES.findIndex(p => Math.round(p * 60) === secs(s)) + 1) % PACES.length];
      s.quickAt = ctx.now; s.say = "";
    },
    async swap(ctx) { act(ctx.state, { pet: (ctx.state.pet + 1) % PETS.length, at: ctx.now }); await sync(ctx, true); },
  },
  timeline(ctx) {
    const s = ctx.state, every = fast(s) ? SLOW : s.every, ms = every * 60000, end = ctx.now + AHEAD * 60000, out = [];
    for (let at = (slot(ctx.now, every) + 1) * ms; at <= end + ms; at += ms) out.push(at);
    if (quick(ctx) && !asking(ctx)) for (let i = 1; i <= burst(ctx); i++) out.push(s.quickAt + i * secs(s) * 1000);
    for (let k = parts(ctx) - 1; k >= 0; k--) {   // mỗi lần đói thêm. Các mốc cách nhau ít nhất 5 phút, nên mốc nào sát mốc khác thì dồn lại
      const at = (s.at || ctx.now) + (s.food - k) * BITE + 1000, near = out.find(x => Math.abs(x - at) < 300000);
      if (near === undefined) out.push(at); else if (near < at) out.push(near + 300000);
    }
    if (fresh(ctx)) out.push(s.sayAt + SAYING + 1000);
    if (asking(ctx)) out.push(s.quiz.at + ASKING + 1000);
    return [...new Set(out)].filter(at => at > ctx.now).sort((a, b) => a - b).map(at => ({ at, state: {} }));
  },
  render(ctx) {
    const f = ctx.family, s = ctx.state, quiz = asking(ctx) ? s.quiz : null, [en, ipa, vi] = WORDS[quiz ? quiz.word : shown(ctx)];
    const col = { ...root, align: "leading", spacing: 0 }, gap = min => Spacer({ minLength: min }), LOW = { horizontal: -4, bottom: -4 };
    const word = (size, o) => t(en, size, "bold", { color: accent, accentable: true, minScale: 0.6, ...LEFT, ...o });
    const sound = (size, o) => second("/" + ipa + "/", size, { minScale: 0.6, ...LEFT, ...o });
    const means = (size, o) => t(vi, size, "semibold", { minScale: 0.7, ...LEFT, ...o });
    const pet = cell => Button({ action: "swap" }, drawPet(ctx, cell));   // chạm vào thú cưng để đổi con khác
    const idle = fast(s) && !quick(ctx);
    const stop = Button({ action: "stop" }, Icon("x", { label: "Dừng", font: 17, weight: "bold", color: INK, width: 32, height: 32, border: { color: { color: INK, opacity: 0.2 }, width: 1 }, clip: "circle" }));
    const page = SPEAK + encodeURIComponent(en) + "/" + s.batch.join(",") + (quiz ? "/quiz" : "");   // say.html#<từ>/<các từ đang học>, đang hỏi thì giấu nghĩa
    const lit = !!globalThis.autoOn?.(), autoInk = lit ? P("#FFC79B", "#3C1E01") : INK;   // bản web: đang bật thì nút tô đậm
    const auto = (side = 12) => Link(page + "/auto", HStack({ spacing: 4, height: 32, padding: { horizontal: side }, clip: "capsule", background: lit ? INK : P("#FFB06E", "#512A01") }, Icon("speaker-high", { font: 17, style: "fill", color: autoInk }), t(globalThis.AUTO_LABEL?.() ?? "Tự đọc", 15, "semibold", { color: autoInk, fixedSize: true })));
    const hear = Link(page, Icon("speaker-high", { label: "Nghe phát âm", font: 17, style: "fill", color: INK, width: 32, height: 32, border: { color: { color: INK, opacity: 0.2 }, width: 1 }, clip: "circle" }));
    const feed = parts(ctx) >= FULL_FOOD ? "Ôn thêm" : "Cho ăn";
    const pace = (name, o) => Button({ action: "pace" }, HStack({ spacing: 6, clip: "capsule", border: { color: { color: INK, opacity: 0.2 }, width: 1 }, ...o }, Icon(idle ? "play" : "clock", { font: 17, weight: "semibold", color: INK, label: idle ? "Chạy lại" : "Đổi nhịp" }), t(name, 15, "semibold", { padding: { trailing: 4 } })));
    const choice = i => {   // trả lời sai: ô sai mờ đi, ô đúng đậm lên và là nút đi tiếp
      const missed = quiz.miss !== undefined, key = missed && i === quiz.word;
      return Button({ action: "answer", args: { pick: i }, hidden: missed && !key }, VStack({ ...WIDE, height: f === "small" || f === "medium" ? 36 : 40, padding: { horizontal: 8 }, cornerRadius: 14, background: key ? INK : P("#FFB06E", "#512A01") }, t(WORDS[i][2], 13, "semibold", { lineLimit: 2, textAlign: "center", ...(key ? { color: P("#FFC79B", "#3C1E01") } : {}) })));
    };
    const grid = picks => VStack({ spacing: 8, margin: LOW, ...WIDE }, HStack({ spacing: 8 }, choice(picks[0]), choice(picks[1])), HStack({ spacing: 8 }, choice(picks[2]), choice(picks[3])));

    if (f === "small") {
      if (quiz) {   // chỉ đủ chỗ cho 2 đáp án
        const wrong = quiz.miss ?? quiz.picks.find(i => i !== quiz.word);
        return VStack(col, HStack({ align: "top", spacing: 4, ...WIDE }, word(en.length > 9 ? 15 : 17, { lineLimit: en.includes(" ") ? 2 : 1, height: 36 }), VStack({ margin: { top: -4, trailing: -4 } }, stop)), gap(4), VStack({ spacing: 8, margin: LOW, ...WIDE }, quiz.picks.filter(i => i === quiz.word || i === wrong).map(choice)));
      }
      return VStack(col, HStack({ align: "top", spacing: 8, ...WIDE }, drawPet(ctx, 2.3), VStack({ align: "leading", spacing: 8, ...LEFT }, meal(ctx, 9),
        Button({ action: "feed" }, Icon("bowl-food", { font: 17, style: "fill", color: root.containerBackground.linear[0], label: feed, ...WIDE, height: 36, background: INK, clip: "capsule" })))),
        gap(4), Link(page + "/auto", HStack({ spacing: 4, height: 38, ...WIDE }, word(en.includes(" ") ? 15 : 17, { lineLimit: en.includes(" ") ? 2 : 1 }), Icon("speaker-high", { font: 20, style: "fill", color: INK, label: "Tự đọc" }))), means(15));
    }
    if (f === "medium") {
      if (quiz) return VStack(col, HStack({ align: "top", spacing: 8, ...WIDE }, word(28, { height: 34 }), VStack({ height: 34 }, meal(ctx, 11)), VStack({ margin: { top: -4, trailing: -4 } }, stop)), gap(4), grid(quiz.picks));
      return HStack({ ...root, spacing: 16 }, VStack({ spacing: 6, width: 86 }, pet(3.55), t(moodOf(ctx), 15, "semibold", { minScale: 0.8 }), meal(ctx, 11)),
        VStack({ align: "leading", spacing: 0, ...FULL }, HStack({ align: "baseline", spacing: 8, ...WIDE }, word(20), second(kilos(ctx), 15, { fixedSize: true })), HStack({ spacing: 8, ...WIDE }, sound(15), auto(8)), means(15), gap(4),
          HStack({ spacing: 8, margin: { trailing: -4, bottom: -4 }, ...WIDE }, main(feed, "feed", undefined, { ...WIDE, height: 32, padding: { horizontal: 4 } }), pace(paceName(s), { width: 106, height: 32 }))));
    }
    const xl = f === "extraLarge", cell = xl ? 6.6 : 4.4;
    const head = HStack({ spacing: 16, ...WIDE }, pet(cell), VStack({ align: "leading", spacing: 6, ...LEFT }, t(moodOf(ctx), 28, "bold", { minScale: 0.7 }), meal(ctx, 16), second(buildOf(ctx).name + " · " + kilos(ctx)), second("Đã thuộc " + known(s) + "/" + WORDS.length + (late(ctx) ? " · chờ gửi" : ""), 15, { minScale: 0.7, ...LEFT })));
    const lesson = [word(xl ? 34 : 28), sound(xl ? 17 : 15, { padding: { top: 6 } })];
    const list = n => VStack({ align: "leading", spacing: 12, ...LEFT }, HStack({ spacing: 8, ...WIDE }, t("Đang học", 17, "semibold", LEFT), auto()), s.batch.filter(i => i !== shown(ctx) || quiz).slice(0, n).map(i => HStack({ spacing: 8, ...WIDE }, t(WORDS[i][0], 15, "semibold", { width: 128, minScale: 0.8, frameAlign: "leading" }), second(quiz ? "" : WORDS[i][2], 15, { lineLimit: 1, minScale: 0.7, ...LEFT }), second((s.hits[i] || 0) + "/" + HITS))));
    return VStack(col, head, gap(12), quiz ? HStack({ align: "top", spacing: 8, ...WIDE }, VStack({ align: "leading", spacing: 0, ...LEFT }, lesson), hear, stop) : HStack({ align: "top", spacing: 8, ...WIDE }, VStack({ align: "leading", spacing: 0, ...LEFT }, lesson), hear), quiz ? null : means(20, { padding: { top: 6 } }), xl ? [gap(12), list(quiz ? 4 : 5)] : quiz ? null : [gap(8), auto()], gap(12),
      quiz ? grid(quiz.picks) : HStack({ spacing: 8, margin: LOW, ...WIDE }, main(feed, "feed", undefined, WIDE), pace("Mỗi " + paceName(s), { height: 40, width: 148 })));
  },
  lockScreen: {
    circular: ctx => Gauge({ value: food(ctx), max: FULL_FOOD, valueLabel: String(parts(ctx)), label: "Độ no", style: "circularCapacity" }),
    rectangular: ctx => { const w = WORDS[shown(ctx)]; return VStack({ align: "leading", spacing: 0, ...LEFT }, Text(w[0], { font: 15, weight: "semibold", lineLimit: 1, minScale: 0.7 }), Text("/" + w[1] + "/", { font: 15, lineLimit: 1, minScale: 0.6, color: "secondary" }), Text(w[2], { font: 15, lineLimit: 1, minScale: 0.7 })); },
    inline: ctx => { const w = WORDS[shown(ctx)], both = w[0] + ": " + w[2]; return Text(both.length > 24 ? w[0] : both, { lineLimit: 1 }); },
  },
};
