package com.gathin.padhome;

import static org.junit.Assert.assertEquals;

import org.junit.Test;

public class SectionTest {
    @Test public void sortsCommonAppsByPackageName() {
        assertEquals(AppRepository.SEC_INTERNET, AppRepository.sectionFromPackage("com.android.chrome"));
        assertEquals(AppRepository.SEC_SOCIAL, AppRepository.sectionFromPackage("com.whatsapp"));
        assertEquals(AppRepository.SEC_ENTERTAINMENT, AppRepository.sectionFromPackage("com.google.android.youtube"));
        assertEquals(AppRepository.SEC_ENTERTAINMENT, AppRepository.sectionFromPackage("com.miui.videoplayer"));
        assertEquals(AppRepository.SEC_PHOTOS, AppRepository.sectionFromPackage("com.miui.gallery"));
        assertEquals(AppRepository.SEC_PRODUCTIVITY, AppRepository.sectionFromPackage("com.google.android.gm"));
        assertEquals(AppRepository.SEC_PRODUCTIVITY, AppRepository.sectionFromPackage("com.miui.notes"));
        assertEquals(AppRepository.SEC_MAPS, AppRepository.sectionFromPackage("com.google.android.apps.maps"));
        assertEquals(AppRepository.SEC_SHOPPING, AppRepository.sectionFromPackage("com.shopee.my"));
        assertEquals(AppRepository.SEC_SYSTEM, AppRepository.sectionFromPackage("com.android.settings"));
        assertEquals(AppRepository.SEC_SYSTEM, AppRepository.sectionFromPackage("com.android.vending"));
    }

    @Test public void unknownPackagesHaveNoHint() {
        assertEquals(-1, AppRepository.sectionFromPackage("com.example.something"));
    }
}
