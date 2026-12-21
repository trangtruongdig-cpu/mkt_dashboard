import { Controller, Get } from "@nestjs/common";
import { ApiOperation, ApiTags } from "@nestjs/swagger";
import {
  BenchmarkScorecardResponseSchema,
  KpiCascadeResponseSchema,
  KpiTargetOverrideListSchema,
  ShareOfSearchResponseSchema,
  type BenchmarkScorecardResponse,
  type KpiCascadeResponse,
  type KpiTargetOverrideList,
  type ShareOfSearchResponse,
} from "@ptit/shared";
import { ZodOkResponse } from "../../common/openapi";
import { KpiService } from "./kpi.service";

@ApiTags("Mục tiêu và KPI")
@Controller("v1")
export class KpiController {
  constructor(private readonly kpiService: KpiService) {}

  @Get("kpi-cascade")
  @ApiOperation({
    summary: "Cây mục tiêu và chỉ số",
    description:
      "Trả về toàn bộ chuỗi suy diễn mục tiêu kinh doanh → marketing → truyền thông, " +
      "kèm các chỉ số gắn với từng mục tiêu. Mỗi chỉ số bắt buộc có xuất xứ dữ liệu " +
      "để truy vết được về nguồn công khai đã sinh ra nó.",
  })
  @ZodOkResponse(
    KpiCascadeResponseSchema,
    "Cây mục tiêu ba tầng kèm chỉ số đo của từng mục tiêu",
  )
  getCascade(): Promise<KpiCascadeResponse> {
    return this.kpiService.getCascade();
  }

  @Get("share-of-search")
  @ApiOperation({
    summary: "Thị phần tìm kiếm hoặc thị phần chú ý theo tuần",
    description:
      "Tỷ trọng của Học viện trong nhóm trường đối sánh, theo tuần. Trường `measure` cho " +
      "biết chuỗi đang đo gì: `search` là thị phần tìm kiếm (Google Trends), `attention` " +
      "là thị phần chú ý (lượt xem Wikipedia). Kho thật hiện chỉ có `attention` vì Google " +
      "chặn Trends. Đây là tín hiệu sớm của kết quả tuyển sinh: nó biến động theo tuần " +
      "trong khi số liệu nhập học mỗi năm mới công bố một lần.",
  })
  @ZodOkResponse(
    ShareOfSearchResponseSchema,
    "Chuỗi tỷ trọng theo tuần, khái niệm đang đo, và xếp hạng kỳ gần nhất",
  )
  getShareOfSearch(): Promise<ShareOfSearchResponse> {
    return this.kpiService.getShareOfSearch();
  }

  @Get("benchmark")
  @ApiOperation({
    summary: "Bảng đối sánh với nhóm trường cạnh tranh",
    description:
      "Học viện đứng thứ mấy trong nhóm sáu trường đối sánh, theo từng chiều đo được. " +
      "Khác với cây mục tiêu: cây mục tiêu nói chỉ số của Học viện so với mục tiêu của " +
      "Học viện, còn bảng này nói phần của Học viện trong nhóm. Mỗi chiều kèm mức phủ " +
      "nhóm đối sánh — trường chưa có số được trả về với giá trị null chứ không phải 0, " +
      "và chiều nào chưa đủ mẫu số thì nói rõ thay vì xếp hạng như đã đủ.",
  })
  @ZodOkResponse(
    BenchmarkScorecardResponseSchema,
    "Bảng đối sánh theo từng chiều, mỗi chiều xếp hạng giảm dần",
  )
  getBenchmark(): Promise<BenchmarkScorecardResponse> {
    return this.kpiService.getBenchmark();
  }

  @Get("kpi-targets")
  @ApiOperation({
    summary: "Các mức cần đạt đã được sửa từ giao diện",
    description:
      "Chỉ liệt kê những chỉ số có mức cần đạt khác mặc định trong mã nguồn, kèm căn cứ, " +
      "người sửa và thời điểm sửa. Mở cho người xem không đăng nhập: mức cần đạt là cam kết " +
      "công khai, và giá trị của nó đã hiện trong cây mục tiêu — che danh sách này chỉ làm " +
      "mất phần căn cứ. Việc SỬA thì cần đăng nhập, xem nhóm Quản trị.",
  })
  @ZodOkResponse(
    KpiTargetOverrideListSchema,
    "Danh sách bản ghi đè mức cần đạt, sắp theo khoá chỉ số",
  )
  listTargets(): Promise<KpiTargetOverrideList> {
    return this.kpiService.listTargets();
  }
}
