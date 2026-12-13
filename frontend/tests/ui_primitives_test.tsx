import { assertEquals, assertStringIncludes } from "@std/assert";
import { renderToString } from "react-dom/server";
import { cn, formatDisplayDate, isSafeExternalUrl } from "../app/lib/utils.ts";
import { Button, buttonVariants } from "../app/components/ui/button.tsx";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "../app/components/ui/card.tsx";
import { Badge } from "../app/components/ui/badge.tsx";
import { Input } from "../app/components/ui/input.tsx";
import { Textarea } from "../app/components/ui/textarea.tsx";
import { Select } from "../app/components/ui/select.tsx";
import { Label } from "../app/components/ui/label.tsx";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../app/components/ui/dialog.tsx";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "../app/components/ui/tabs.tsx";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "../app/components/ui/alert.tsx";
import { Skeleton } from "../app/components/ui/skeleton.tsx";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "../app/components/ui/popover.tsx";

Deno.test("cn utility resolves conflicting Tailwind utilities", () => {
  assertEquals(cn("px-2 py-1", "px-4"), "py-1 px-4");
  assertEquals(
    cn("text-sm", undefined, false, "font-bold"),
    "text-sm font-bold",
  );
});

Deno.test("isSafeExternalUrl blocks dangerous URL schemes", () => {
  assertEquals(isSafeExternalUrl("https://kushwaha.dev"), true);
  assertEquals(isSafeExternalUrl("http://localhost:8080"), true);
  assertEquals(isSafeExternalUrl("/projects"), true);
  assertEquals(isSafeExternalUrl("//evil.example"), false);
  assertEquals(isSafeExternalUrl("javascript:alert(1)"), false);
  assertEquals(isSafeExternalUrl("data:text/html,<script>"), false);
});

Deno.test("formatDisplayDate formats valid ISO strings safely", () => {
  const formatted = formatDisplayDate("2026-12-03T00:00:00Z");
  assertStringIncludes(formatted, "2026");
  assertEquals(formatDisplayDate("not-a-date"), "");
  assertEquals(formatDisplayDate(null), "");
});

Deno.test("Button, Card, Badge, and form primitives render via SSR", () => {
  const html = renderToString(
    <Card variant="interactive">
      <CardHeader>
        <CardTitle>Architecture</CardTitle>
        <CardDescription>Distributed systems blueprint</CardDescription>
      </CardHeader>
      <CardContent className="space-y-2">
        <Badge variant="mono">Spring Boot</Badge>
        <Label htmlFor="demo-input" required>
          Project Name
        </Label>
        <Input id="demo-input" error placeholder="Enter name" />
        <Textarea aria-label="Details" />
        <Select aria-label="Category">
          <option value="eng">Engineering</option>
        </Select>
        <Skeleton className="h-4 w-24" />
      </CardContent>
      <CardFooter>
        <Button variant="default" size="lg">
          Submit
        </Button>
        <a href="/projects" className={buttonVariants({ variant: "outline" })}>
          Explore
        </a>
      </CardFooter>
    </Card>,
  );

  assertStringIncludes(html, "Architecture");
  assertStringIncludes(html, "Spring Boot");
  assertStringIncludes(html, "(required)");
  assertStringIncludes(html, 'aria-invalid="true"');
  assertStringIncludes(html, "border-danger");
});

Deno.test("Dialog, Tabs, Popover, and Alert primitives render cleanly", () => {
  const html = renderToString(
    <div>
      <Alert variant="destructive">
        <AlertTitle>Validation Error</AlertTitle>
        <AlertDescription>Check required fields.</AlertDescription>
      </Alert>
      <Tabs defaultValue="overview">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>
        <TabsContent value="overview">Overview Content</TabsContent>
        <TabsContent value="settings">Settings Content</TabsContent>
      </Tabs>
      <Dialog>
        <DialogTrigger>Open</DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm</DialogTitle>
            <DialogDescription>Proceed carefully.</DialogDescription>
          </DialogHeader>
          <DialogFooter>OK</DialogFooter>
        </DialogContent>
      </Dialog>
      <Popover>
        <PopoverTrigger>Menu</PopoverTrigger>
        <PopoverContent>Options</PopoverContent>
      </Popover>
    </div>,
  );

  assertStringIncludes(html, 'role="alert"');
  assertStringIncludes(html, "Overview Content");
  assertStringIncludes(html, "Open");
  assertStringIncludes(html, "Menu");
});
