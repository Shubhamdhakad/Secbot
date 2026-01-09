import Bot from "./Components/Bot";

export default function Home() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 font-sans dark:bg-black p-4">
      <main className="flex w-full items-center justify-center">
        <Bot />
      </main>
    </div>
  );
}
