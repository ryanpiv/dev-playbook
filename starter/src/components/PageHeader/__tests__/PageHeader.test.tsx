import { render, screen } from "@testing-library/react";

import { PageHeader } from "@components/PageHeader";

describe("PageHeader", () => {
  it("gives the page its heading, eyebrow and lede", () => {
    render(<PageHeader eyebrow="Docs" title="Getting started" lede="How to run it." />);

    expect(screen.getByRole("heading", { level: 1, name: "Getting started" })).toBeInTheDocument();
    expect(screen.getByText("Docs")).toHaveClass("pageHeader__eyebrow");
    expect(screen.getByText("How to run it.")).toBeInTheDocument();
  });

  it("leaves out what it isn't given", () => {
    const { container } = render(<PageHeader title="Only a title" />);

    expect(container.querySelectorAll("p")).toHaveLength(0);
  });
});
