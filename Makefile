CSOUND_DISTRHO_REPO ?= nonameentername/csound-distrho
CSOUND_DISTRHO_VERSION ?= v0.1.0-beta.1
BUILD_TYPE ?= release
TEMPLATES_DIR ?= build/templates

PLUGIN_NAME := csound-distrho-example
LINUX_SRC := $(TEMPLATES_DIR)/build/linux/$(BUILD_TYPE)

.PHONY: download-templates lv2 lv2-run vst3 clean

$(LINUX_SRC)/bin/csound-distrho.lv2:
	@$(MAKE) download-templates PLATFORM=linux

download-templates:
	@PLATFORM=$${PLATFORM:-linux}; \
	ARCHIVE="templates_$${PLATFORM}_csound-distrho_$(CSOUND_DISTRHO_VERSION).zip"; \
	URL="https://github.com/$(CSOUND_DISTRHO_REPO)/releases/download/$(CSOUND_DISTRHO_VERSION)/$${ARCHIVE}"; \
	mkdir -p $(TEMPLATES_DIR); \
	echo "Downloading $${URL}..."; \
	curl -fSL "$${URL}" -o "$(TEMPLATES_DIR)/$${ARCHIVE}"; \
	unzip -qo "$(TEMPLATES_DIR)/$${ARCHIVE}" -d "$(TEMPLATES_DIR)"; \
	rm -f "$(TEMPLATES_DIR)/$${ARCHIVE}"

lv2: $(LINUX_SRC)/bin/csound-distrho.lv2
	mkdir -p build/linux
	rm -rf build/linux/$(PLUGIN_NAME).lv2
	cp -a $(LINUX_SRC)/bin/csound-distrho.lv2 build/linux/$(PLUGIN_NAME).lv2
	rm -rf build/linux/$(PLUGIN_NAME).lv2/ui build/linux/$(PLUGIN_NAME).lv2/*.ttl
	cp -a ui distrho_plugin_info.json default.csd build/linux/$(PLUGIN_NAME).lv2/
	cd build/linux/$(PLUGIN_NAME).lv2 && $(abspath $(LINUX_SRC)/lv2_ttl_generator) ./csound-distrho_dsp.so
	mkdir -p ~/.lv2
	rm -rf ~/.lv2/$(PLUGIN_NAME).lv2
	cp -a build/linux/$(PLUGIN_NAME).lv2 ~/.lv2/

lv2-run: lv2
	jalv.gtk3 https://github.com/nonameentername/csound-distrho-example

vst3: $(LINUX_SRC)/bin/csound-distrho.lv2
	mkdir -p build/linux
	rm -rf build/linux/$(PLUGIN_NAME).vst3
	cp -a $(LINUX_SRC)/bin/csound-distrho.vst3 build/linux/$(PLUGIN_NAME).vst3
	mv build/linux/$(PLUGIN_NAME).vst3/Contents/x86_64-linux/csound-distrho.so \
	   build/linux/$(PLUGIN_NAME).vst3/Contents/x86_64-linux/$(PLUGIN_NAME).so
	rm -rf build/linux/$(PLUGIN_NAME).vst3/Contents/x86_64-linux/ui
	cp -a ui distrho_plugin_info.json default.csd build/linux/$(PLUGIN_NAME).vst3/Contents/x86_64-linux/
	mkdir -p ~/.vst3
	rm -rf ~/.vst3/$(PLUGIN_NAME).vst3
	cp -a build/linux/$(PLUGIN_NAME).vst3 ~/.vst3/

clean:
	rm -rf build
