/*
 * Mã nhóm mẫu: family03
 * Người phụ trách: Minh
 * Chức năng: Tìm ước chung lớn nhất.
 * Hồ sơ và quy ước nhập/xuất: docs/families/family03.md
 */
#include <stdio.h>
#include <stdlib.h>
#include <errno.h>
#include <ctype.h>
#include <string.h>

static const unsigned char encoded_0[] = {226,201,211,194,213,135,211,208,200,135,201,200,201,138,201,194,192,198,211,206,209,194,135,206,201,211,194,192,194,213,212,157,173,167};
static const unsigned char encoded_1[] = {226,213,213,200,213,157,135,201,200,135,206,201,215,210,211,135,208,198,212,135,215,213,200,209,206,195,194,195,137,173,167};
static const unsigned char encoded_2[] = {226,213,213,200,213,157,135,206,201,215,210,211,135,203,206,201,194,135,206,212,135,211,200,200,135,203,200,201,192,137,173,167};
static const unsigned char encoded_3[] = {226,213,213,200,213,157,135,206,201,209,198,203,206,195,135,193,206,213,212,211,135,206,201,211,194,192,194,213,137,173,167};
static const unsigned char encoded_4[] = {226,213,213,200,213,157,135,206,201,211,194,192,194,213,212,135,202,210,212,211,135,197,194,135,212,194,215,198,213,198,211,194,195,135,197,222,135,208,207,206,211,194,212,215,198,196,194,137,173,167};
static const unsigned char encoded_5[] = {226,213,213,200,213,157,135,212,194,196,200,201,195,135,206,201,211,194,192,194,213,135,206,212,135,202,206,212,212,206,201,192,137,173,167};
static const unsigned char encoded_6[] = {226,213,213,200,213,157,135,206,201,209,198,203,206,195,135,212,194,196,200,201,195,135,206,201,211,194,192,194,213,137,173,167};
static const unsigned char encoded_7[] = {226,213,213,200,213,157,135,212,194,196,200,201,195,135,206,201,211,194,192,194,213,135,206,212,135,200,210,211,135,200,193,135,213,198,201,192,194,137,173,167};
static const unsigned char encoded_8[] = {226,213,213,200,213,157,135,206,201,215,210,211,135,202,210,212,211,135,196,200,201,211,198,206,201,135,194,223,198,196,211,203,222,135,211,208,200,135,206,201,211,194,192,194,213,212,137,173,167};
static const unsigned char encoded_9[] = {226,213,213,200,213,157,135,201,194,192,198,211,206,209,194,135,206,201,211,194,192,194,213,212,135,198,213,194,135,201,200,211,135,198,203,203,200,208,194,195,137,173,167};
static const unsigned char encoded_10[] = {226,213,213,200,213,157,135,224,228,227,135,200,193,135,151,135,198,201,195,135,151,135,206,212,135,210,201,195,194,193,206,201,194,195,137,173,167};
static const unsigned char encoded_11[] = {228,198,203,196,210,203,198,211,206,201,192,135,211,207,194,135,192,213,194,198,211,194,212,211,135,196,200,202,202,200,201,135,195,206,209,206,212,200,213,137,137,137,173,167};
static const unsigned char encoded_12[] = {224,228,227,135,154,135,130,203,203,195,173,167};
static const unsigned char encoded_13[] = {228,198,203,196,210,203,198,211,206,200,201,135,196,200,202,215,203,194,211,194,195,135,212,210,196,196,194,212,212,193,210,203,203,222,137,173,167};
static const unsigned char *encoded_table[] = {encoded_0,encoded_1,encoded_2,encoded_3,encoded_4,encoded_5,encoded_6,encoded_7,encoded_8,encoded_9,encoded_10,encoded_11,encoded_12,encoded_13};
static const unsigned long encoded_sizes[] = {34,31,32,31,50,35,32,40,49,43,37,44,12,37};
static char decoded_table[14][50];
static int decoded_ready[14];
static const char *lab_string(unsigned index) {
    if (!decoded_ready[index]) {
        for (unsigned long i = 0; i < encoded_sizes[index]; i++) {
            decoded_table[index][i] = (char)(encoded_table[index][i] ^ 167);
        }
        decoded_ready[index] = 1;
    }
    return decoded_table[index];
}


long long gcd(long long a, long long b) {
    while (b != 0) {
        long long remainder = a % b;
        a = b;
        b = remainder;
    }
    return a;
}

int main(void) {
    char line[256];
    char *end;
    long long a, b;

    printf(lab_string(0));

    if (fgets(line, sizeof(line), stdin) == NULL) {
        fprintf(stderr, lab_string(1));
        return 1;
    }

    if (strchr(line, '\n') == NULL && strlen(line) == sizeof(line) - 1) {
        fprintf(stderr, lab_string(2));
        return 1;
    }

    errno = 0;
    a = strtoll(line, &end, 10);

    if (end == line || errno == ERANGE) {
        fprintf(stderr, lab_string(3));
        return 1;
    }

    if (*end != '\0' && !isspace((unsigned char)*end)) {
        fprintf(stderr, lab_string(4));
        return 1;
    }

    while (isspace((unsigned char)*end)) {
        end++;
    }

    if (*end == '\0') {
        fprintf(stderr, lab_string(5));
        return 1;
    }

    errno = 0;
    char *second = end;
    b = strtoll(second, &end, 10);
    if (end == second) {
        fprintf(stderr, lab_string(6));
        return 1;
    }

    if (errno == ERANGE) {
        fprintf(stderr, lab_string(7));
        return 1;
    }

    while (isspace((unsigned char)*end)) {
        end++;
    }

    if (*end != '\0') {
        fprintf(stderr, lab_string(8));
        return 1;
    }

    if (a < 0 || b < 0) {
        fprintf(stderr, lab_string(9));
        return 1;
    }

    if (a == 0 && b == 0) {
        fprintf(stderr, lab_string(10));
        return 1;
    }

    printf(lab_string(11));
    printf(lab_string(12), gcd(a, b));
    printf(lab_string(13));

    return 0;
}
