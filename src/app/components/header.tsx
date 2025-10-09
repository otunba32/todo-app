// "use client";


import {
  CheckCircleOutlined,
} from "@ant-design/icons";

export default function Header() {
  return (
    <header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b border-slate-200 dark:border-slate-800 bg-background-light/80 dark:bg-background-dark/80 backdrop-blur-md px-4 sm:px-6 md:px-8">
      <div className=" flex items-center gap-3">
        <span className="material-symbols-outlined text-primary text-3xl">
          <CheckCircleOutlined style={{ fontSize: "30px" }} />
        </span>
        <h1 className="text-xl font-bold">TodoApp</h1>
      </div>
      <div className="flex items-center gap-8 ">
      
      </div>
    </header>
  );
}
