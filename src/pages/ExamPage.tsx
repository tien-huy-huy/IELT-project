import { useState } from "react";

export default function ExamPage() {
  const parts =[
    "Part 1: Câu 1 - 13",
    "Part 2: Câu 14 - 26",
    "Part 3: Câu 27 - 40",
  ];
  const [selectedPart, setSelectedPart] = useState("Part 1: Câu 1 - 13")
  return <div>
    <h2 className="px-19 pt-8 text-2xl font-bold">IELTS Collection 1 Reading Test 1</h2>
      <p className="px-19 pt-2 text-gray-500">IELTS Academic - Reading - 3 phần thi - 40 câu hỏi - 60 phút</p>
      <div className="px-19 py-8 flex w-full">
        <div className="p-1 gap-4 flex-row border rounded-2xl w-full">
          {parts.map((part)=>(
                <button 
                      key ={part}
                      type="button" 
                      className={`px-5 py-2 border rounded-2xl w-[280px] h-[50px] cursor-pointer ${selectedPart === part ? "bg-[#062962] text-white" : " bg-gray-200 border-gray-500 hover:bg-[#062962] hover:text-white"}`}                    
                      onClick={()=> setSelectedPart(part)}
                      >{part}</button>
          ))}

          <div className="flex flex-row justify-between items-center">
            <p>Dành khoảng 20 phút cho part 1</p>
            <div className="flex gap-4">
                <p>Đánh dấu</p>
                <p>Ghi chú</p>
            </div>
          </div>

          <div>
            <p>A   In many cities, roofs are an overlooked resource. A research project in the city of Bellford began in 1998, when the first experimental green roof was installed on a public library. Instead of tiles alone, the roof contained a waterproof layer, a lightweight growing medium and a mixture of plants. Researchers wanted to find out whether this small change could make urban buildings more comfortable.</p>
          </div>
        </div>
        
        <div className="px-5 w-1/4">
          <div className="p-4 border rounded-2xl bg-gray-200 w-[220px] h-[150px]">
            <p>Thời gian còn lại</p>
            <h2>04:32</h2>
            <button type="button">Nộp bài</button>
          </div>
        </div>
      </div>
      
  </div>;
}
