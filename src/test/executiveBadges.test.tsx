import { it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { StoryExecutiveBadges } from "@/components/stories/StoryHooks";
vi.mock("@/components/stories/FollowTopicButton", () => ({ FollowTopicButton: () => null }));
it("opens the role stream without triggering the enclosing story", () => {
  const openStory = vi.fn();
  render(<MemoryRouter><article onClick={openStory}><StoryExecutiveBadges story={{ title: "Marketing spending grows" }} /></article></MemoryRouter>);
  const badge = screen.getByRole("link", { name: "CMO news" });
  expect(badge).toHaveAttribute("href", "/executive/cmo");
  fireEvent.click(badge);
  expect(openStory).not.toHaveBeenCalled();
});
