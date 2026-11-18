LATEX_DIR := latex
PDF_DIR := pdfs
TARGET := relatorio-sbc.pdf

.PHONY: pdf clean

pdf:
	@mkdir -p $(PDF_DIR)
	cd $(LATEX_DIR) && pdflatex -interaction=nonstopmode main.tex
	cd $(LATEX_DIR) && bibtex main || true
	cd $(LATEX_DIR) && pdflatex -interaction=nonstopmode main.tex
	cd $(LATEX_DIR) && pdflatex -interaction=nonstopmode main.tex
	cp $(LATEX_DIR)/main.pdf $(PDF_DIR)/$(TARGET)

clean:
	rm -f $(LATEX_DIR)/*.aux $(LATEX_DIR)/*.log $(LATEX_DIR)/*.out $(LATEX_DIR)/*.toc \
	      $(LATEX_DIR)/*.bbl $(LATEX_DIR)/*.blg $(LATEX_DIR)/*.lof $(LATEX_DIR)/*.lot \
	      $(LATEX_DIR)/*.fls $(LATEX_DIR)/*.fdb_latexmk $(LATEX_DIR)/*.synctex.gz \
	      $(LATEX_DIR)/main.pdf
